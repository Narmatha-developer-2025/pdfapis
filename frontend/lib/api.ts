import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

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
export const pdfService = {
  merge: (files: File[]) => {
    const formData = new FormData()
    files.forEach(file => formData.append('files', file))
    return api.post('/pdf/merge', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  split: (file: File, pagesPerSplit: number) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('pagesPerSplit', pagesPerSplit.toString())
    return api.post('/pdf/split', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  compress: (file: File, quality: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('quality', quality)
    return api.post('/pdf/compress', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  watermark: (file: File, text: string, options?: { opacity?: number; fontSize?: number; rotation?: number }) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('text', text)
    if (options?.opacity) formData.append('opacity', options.opacity.toString())
    if (options?.fontSize) formData.append('fontSize', options.fontSize.toString())
    if (options?.rotation) formData.append('rotation', options.rotation.toString())
    return api.post('/pdf/watermark', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  encrypt: (file: File, password: string, options?: { allowPrinting?: boolean; allowCopying?: boolean }) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('password', password)
    if (options?.allowPrinting !== undefined) formData.append('allowPrinting', options.allowPrinting.toString())
    if (options?.allowCopying !== undefined) formData.append('allowCopying', options.allowCopying.toString())
    return api.post('/pdf/encrypt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  decrypt: (file: File, password: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('password', password)
    return api.post('/pdf/decrypt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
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
