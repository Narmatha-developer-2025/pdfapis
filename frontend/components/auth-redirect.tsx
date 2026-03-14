"use client"

import { useEffect } from "react"
import { isAuthenticated, getToken, getRefreshToken, getUser, redirectToAdmin } from "@/lib/auth"

export function AuthRedirect() {
  useEffect(() => {
    if (isAuthenticated()) {
      const token = getToken()
      const refreshToken = getRefreshToken()
      const user = getUser()
      if (token && refreshToken && user) {
        redirectToAdmin(token, refreshToken, user)
      }
    }
  }, [])

  return null
}
