export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('refreshToken')
}

export function getUser(): { username: string; email: string; profileImage?: string } | null {
  if (typeof window === 'undefined') return null
  const user = localStorage.getItem('user')
  if (!user) return null
  try {
    return JSON.parse(user)
  } catch {
    return null
  }
}

export function setAuth(token: string, refreshToken: string, user: { username: string; email: string; profileImage?: string }): void {
  localStorage.setItem('token', token)
  localStorage.setItem('refreshToken', refreshToken)
  localStorage.setItem('user', JSON.stringify(user))
}

export function updateAccessToken(token: string): void {
  localStorage.setItem('token', token)
}

export function clearAuth(): void {
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('user')
}

export function isAuthenticated(): boolean {
  return !!getToken()
}

export function redirectToAdmin(token: string, refreshToken: string, user: { username: string; email: string; profileImage?: string }): void {
  const { ADMIN_URL } = require('./api')
  const params = new URLSearchParams({
    token,
    refresh_token: refreshToken,
    username: user.username,
    email: user.email,
  })
  if (user.profileImage) {
    params.set('profile_image', user.profileImage)
  }
  window.location.href = `${ADMIN_URL}/auth/callback?${params.toString()}`
}
