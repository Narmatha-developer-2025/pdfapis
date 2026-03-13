import axios from 'axios'
import { getRefreshToken, updateAccessToken, clearAuth } from './auth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'
export const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3033'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add JWT token to all requests
api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor - auto-refresh access token on 401
let isRefreshing = false
let failedQueue: Array<{ resolve: (token: string) => void; reject: (error: any) => void }> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (token) {
      prom.resolve(token)
    } else {
      prom.reject(error)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // If 401 and not already retrying and not an auth endpoint
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      typeof window !== 'undefined' &&
      !originalRequest.url?.includes('/auth/')
    ) {
      const refreshToken = getRefreshToken()

      if (!refreshToken) {
        clearAuth()
        window.location.href = '/login'
        return Promise.reject(error)
      }

      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        })

        const newAccessToken = response.data.token
        updateAccessToken(newAccessToken)
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        processQueue(null, newAccessToken)
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        clearAuth()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// Auth Service
export const authService = {
  signup: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/signup', data),
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', data),
  verifyEmail: (token: string) =>
    api.post('/auth/verify', { token }),
  resendVerification: (email: string) =>
    api.post('/auth/resend-verification', { email }),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refresh_token: refreshToken }),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refresh_token: refreshToken }),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (data: { email: string; otp: string; new_password: string }) =>
    api.post('/auth/reset-password', data),
  socialLogin: (data: { clerk_token: string; email: string; username?: string; image_url?: string }) =>
    api.post('/auth/social', data),
}

// API Key Management
export const apiKeyService = {
  create: (data: { name: string; description?: string; requestLimit?: number }) =>
    api.post('/keys', data),
  getAll: () => api.get('/keys'),
  getById: (id: number) => api.get(`/keys/${id}`),
  revoke: (id: number) => api.delete(`/keys/${id}/revoke`),
  delete: (id: number) => api.delete(`/keys/${id}`),
}

// PDF Operations
const multipartConfig = { headers: { 'Content-Type': 'multipart/form-data' } }

export const pdfService = {
  pdfToImage: (file: File, format: string = 'png', dpi: number = 150) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('format', format)
    formData.append('dpi', dpi.toString())
    return api.post('/pdf/pdf-to-image', formData, multipartConfig)
  },

  imageToPdf: (files: File[]) => {
    const formData = new FormData()
    files.forEach(file => formData.append('files', file))
    return api.post('/pdf/image-to-pdf', formData, multipartConfig)
  },

  merge: (files: File[]) => {
    const formData = new FormData()
    files.forEach(file => formData.append('files', file))
    return api.post('/pdf/merge', formData, multipartConfig)
  },

  split: (file: File, pagesPerSplit: number) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('pagesPerSplit', pagesPerSplit.toString())
    return api.post('/pdf/split', formData, multipartConfig)
  },

  compress: (file: File, quality: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('quality', quality)
    return api.post('/pdf/compress', formData, multipartConfig)
  },

  lock: (file: File, password: string, options?: { allowPrinting?: boolean; allowCopying?: boolean }) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('password', password)
    if (options?.allowPrinting !== undefined) formData.append('allowPrinting', options.allowPrinting.toString())
    if (options?.allowCopying !== undefined) formData.append('allowCopying', options.allowCopying.toString())
    return api.post('/pdf/lock', formData, multipartConfig)
  },

  unlock: (file: File, password: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('password', password)
    return api.post('/pdf/unlock', formData, multipartConfig)
  },

  removeWatermark: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/pdf/remove-watermark', formData, multipartConfig)
  },

  addWatermark: (file: File, text: string, options?: { opacity?: number; fontSize?: number; rotation?: number }) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('text', text)
    if (options?.opacity !== undefined) formData.append('opacity', options.opacity.toString())
    if (options?.fontSize !== undefined) formData.append('fontSize', options.fontSize.toString())
    if (options?.rotation !== undefined) formData.append('rotation', options.rotation.toString())
    return api.post('/pdf/add-watermark', formData, multipartConfig)
  },

  pdfOcr: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/pdf/pdf-ocr', formData, multipartConfig)
  },

  imageOcr: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/pdf/image-ocr', formData, multipartConfig)
  },

  parseExtract: (file: File, mode: string = 'text', pages: string = 'all') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('mode', mode)
    formData.append('pages', pages)
    return api.post('/pdf/parse-extract', formData, multipartConfig)
  },

  generatePdf: (request: {
    url?: string
    html_content?: string
    css_content?: string
    wait_till?: number
    full_page?: boolean
    view_port_width?: number
    view_port_height?: number
    output_format?: string
    output_filename?: string
  }) => {
    return api.post('/pdf/generate', request)
  },
}

export const downloadFile = (url: string, filename: string) => {
  api.get(url, { responseType: 'blob' }).then(response => {
    const blob = new Blob([response.data])
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = filename
    link.click()
  })
}
