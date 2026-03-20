"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { SignUp, useAuth, useClerk } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { FileText, Loader2 } from "lucide-react"
import { isAuthenticated, clearAuth } from "@/lib/auth"

const clerkAppearance = {
  elements: {
    rootBox: "w-full",
    cardBox: "shadow-none w-full",
    headerTitle: "!hidden",
    headerSubtitle: "!hidden",
    header: "!hidden",
    footer: "!hidden",
  },
  variables: {
    colorPrimary: "hsl(221.2, 83.2%, 53.3%)",
    colorText: "hsl(222.2, 84%, 4.9%)",
    colorTextSecondary: "hsl(215.4, 16.3%, 46.9%)",
    colorBackground: "hsl(0, 0%, 100%)",
    colorInputBackground: "hsl(0, 0%, 100%)",
    colorInputText: "hsl(222.2, 84%, 4.9%)",
    borderRadius: "0.5rem",
    fontFamily: "inherit",
    fontSize: "0.875rem",
  },
}

function SignupContent() {
  const { isSignedIn, isLoaded: clerkLoaded } = useAuth()
  const { signOut: clerkSignOut } = useClerk()
  const [clerkCleared, setClerkCleared] = useState(false)

  useEffect(() => {
    if (!clerkLoaded) return
    if (isSignedIn && !isAuthenticated()) {
      clerkSignOut({ redirectUrl: '/signup' }).then(() => setClerkCleared(true))
    } else {
      setClerkCleared(true)
    }
  }, [clerkLoaded, isSignedIn])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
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
            <Link href="/login">
              <Button style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}
      className="text-white border-0 hover:opacity-90">Login</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold">Create an Account</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Sign up to start using PDF API Hub
              </p>
            </div>
            {clerkCleared ? (
              <SignUp
                routing="hash"
                forceRedirectUrl="/sso-callback"
                appearance={clerkAppearance}
              />
            ) : (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>
          <div className="border-t px-8 py-4 bg-gray-50">
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-primary hover:underline font-medium"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <SignupContent />
    </Suspense>
  )
}