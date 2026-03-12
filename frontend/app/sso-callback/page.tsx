"use client"

import { useEffect } from "react"
import { useAuth, useUser } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/api"
import { setAuth } from "@/lib/auth"
import { Loader2 } from "lucide-react"

export default function SSOCallbackPage() {
  const { getToken, isSignedIn, isLoaded: isAuthLoaded } = useAuth()
  const { user, isLoaded: isUserLoaded } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthLoaded || !isUserLoaded) return
    if (!isSignedIn || !user) {
      router.push("/login")
      return
    }

    // Prevent duplicate calls using sessionStorage
    if (sessionStorage.getItem("sso_login_in_progress") === "true") return
    sessionStorage.setItem("sso_login_in_progress", "true")

    const handleSocialLogin = async () => {
      try {
        const clerkToken = await getToken()
        if (!clerkToken) {
          sessionStorage.removeItem("sso_login_in_progress")
          router.push("/login")
          return
        }

        const email = user.primaryEmailAddress?.emailAddress
        if (!email) {
          console.error("No email found in Clerk user")
          sessionStorage.removeItem("sso_login_in_progress")
          router.push("/login")
          return
        }

        const response = await authService.socialLogin({
          clerk_token: clerkToken,
          email,
          username: user.username || undefined,
          image_url: user.imageUrl || undefined,
        })
        const { token, refresh_token, username, email: userEmail } = response.data
        setAuth(token, refresh_token, { username, email: userEmail })
        sessionStorage.removeItem("sso_login_in_progress")
        router.push("/tools")
      } catch (err) {
        console.error("Social login failed:", err)
        sessionStorage.removeItem("sso_login_in_progress")
        router.push("/login")
      }
    }

    handleSocialLogin()
  }, [isAuthLoaded, isUserLoaded, isSignedIn, user, getToken, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-sm text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  )
}
