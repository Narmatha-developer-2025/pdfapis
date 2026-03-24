"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth, useClerk, SignIn } from "@clerk/nextjs"
import { useSignIn } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PasswordInput } from "@/components/password-input"
import { Separator } from "@/components/ui/separator"
import { Loader2 } from "lucide-react"
import {
  isAuthenticated,
  clearAuth,
  getToken,
  getRefreshToken,
  getUser,
  redirectToAdmin,
} from "@/lib/auth"

const clerkAppearance = {
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "shadow-none w-full",
    card: "shadow-none border-0 bg-transparent p-0",

    header: "hidden",
    footer: "hidden",
    form: "hidden",
    formFieldRow: "hidden",
    formButtonPrimary: "hidden",
    dividerRow: "hidden",

    socialButtonsBlockButton:
      "w-full border border-gray-300 rounded-lg h-11 text-sm font-medium hover:bg-gray-100 flex items-center justify-center gap-2",
  },
}

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isSignedIn, isLoaded } = useAuth()
  const { signOut: clerkSignOut } = useClerk()

  const { signIn, errors, fetchStatus } = useSignIn()
    const [isClearing, setIsClearing] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

    // Handle logout - clear both Clerk and custom auth
 useEffect(() => {
  const isLogout = searchParams.get("logout") === "true"
  const isSessionExpired = searchParams.get("session_expired") === "true"
  
  if (isLogout || isSessionExpired) {
    setIsClearing(true)
    clearAuth()
    
    if (isSignedIn) {
      // Use signOut with redirectUrl instead of manual navigation
      clerkSignOut({ redirectUrl: '/login' }).then(() => {
        setIsClearing(false)
      })
    } else {
      // Force a full page reload to reset state
      window.location.href = '/login'
    }
  }
}, [searchParams, isSignedIn, clerkSignOut])

  useEffect(() => {
    if (!isLoaded) return

    if (isSignedIn && isAuthenticated()) {
      const token = getToken()
      const refreshToken = getRefreshToken()
      const user = getUser()
      if (token && refreshToken && user) {
        redirectToAdmin(token, refreshToken, user)
      }
    }
  }, [isLoaded, isSignedIn])
 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Double check there's no existing session before attempting sign-in
    if (isSignedIn) {
      await clerkSignOut()
      // Wait a moment for the sign out to complete
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    const { error } = await signIn.password({
      identifier: email,
      password: password,
    })

    if (error) {
      console.error(JSON.stringify(error, null, 2))
      
      // If session exists error, force sign out and retry
      if (error.code === 'session_exists') {
        await clerkSignOut()
        setTimeout(() => {
          window.location.reload()
        }, 500)
      }
      return
    }

    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: async ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask)
            return
          }

          const url = decorateUrl('/sso-callback')
          if (url.startsWith('http')) {
            window.location.href = url
          } else {
            router.push(url)
          }
        },
      })
    } else if (signIn.status === 'needs_second_factor') {
      router.push('/verify-mfa')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* 🔥 HEADER */}
      <header className="h-16 sticky top-0 z-50 w-full border-b bg-white">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
             {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
          }}>📄</div>
          <span style={{ fontWeight: 800, fontSize:"20", letterSpacing: "-0.5px" }}>
            <span style={{ color: "#111827" }}>pdf</span>
            <span style={{ color: "#22c55e" }}>apihub</span>
          </span>
        </div>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/signup">
              <Button style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}
      className="text-white border-0 hover:opacity-90">Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* MAIN */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 space-y-6">

          <div className="text-center">
            <h1 className="text-2xl font-bold">Welcome Back</h1>
            <p className="text-sm text-gray-500">
            Login to your PDF API Hub account
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-2"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm">
                <Label>Password</Label>
                <Link href="/forget-password" className="text-blue-600">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2"
                required
              />
            </div>

          <Button
  type="submit"
  className="w-full text-white font-medium rounded-lg shadow-md transition-all duration-200"
  disabled={fetchStatus === 'fetching'}
  style={{
    background: "linear-gradient(180deg, #4f8dfd, #2b6de9)",
  }}
>
  {fetchStatus === 'fetching' ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Signing in...
    </>
  ) : (
    "Continue"
  )}
</Button>
          </form>

          {/* DIVIDER */}
          <div className="relative">
            <Separator />
            <span className="absolute left-1/2 -translate-x-1/2 bg-white px-2 text-xs text-gray-400 -top-2">
              OR CONTINUE WITH
            </span>
          </div>

          {/* GOOGLE LOGIN */}
          <SignIn
            routing="hash"
            fallbackRedirectUrl="/sso-callback"
            appearance={clerkAppearance}
          />

          <p className="text-center text-sm text-gray-500">
            Don’t have an account?{" "}
            <Link href="/signup" className="text-blue-600">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>}>
      <LoginContent />
    </Suspense>
  )
}