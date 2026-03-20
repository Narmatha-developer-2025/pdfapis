"use client"

import { useEffect } from "react"
import { useAuth, useUser } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/api"
import { setAuth, redirectToAdmin } from "@/lib/auth"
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

    let cancelled = false

    const handleSocialLogin = async () => {
      try {
        const clerkToken = await getToken()
        if (cancelled) return
        if (!clerkToken) {
          console.error("No clerk token found")
          router.push("/login")
          return
        }

        const email = user.primaryEmailAddress?.emailAddress
        if (!email) {
          console.error("No email found in Clerk user")
          router.push("/login")
          return
        }

        const account = user.externalAccounts?.[0]
        const provider = account?.provider || "google"

        // Debug log
        console.log("Sending to backend:", {
          clerk_token: clerkToken,
          email,
          username: user.username || undefined,
          image_url: user.imageUrl || undefined,
          provider,
        })

        const response = await authService.socialLogin({
          clerk_token: clerkToken,
          email,
          username: user.username || undefined,
          image_url: user.imageUrl || undefined,
          provider,
        })

        if (cancelled) return

        console.log("Backend response:", response.data)

        const {
          token,
          refresh_token,
          username,
          email: userEmail,
          profile_image
        } = response.data

        const userData = {
          username,
          email: userEmail,
          profileImage: profile_image
        }

        setAuth(token, refresh_token, userData)
        redirectToAdmin(token, refresh_token, userData)

      } catch (err: any) {
        console.error("Social login failed:", err)
        console.error("Error response data:", err.response?.data)
        console.error("Error status:", err.response?.status)
        console.error("Error message:", err.response?.data?.message)
        if (!cancelled) router.push("/login")
      }
    }

    handleSocialLogin()
    return () => { cancelled = true }
  }, [isAuthLoaded, isUserLoaded, isSignedIn])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-sm text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  )
}