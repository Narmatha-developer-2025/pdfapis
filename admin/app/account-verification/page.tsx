"use client"

import { useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { authService, FRONTEND_URL } from "@/lib/api"
import { setAuth, redirectToAdmin, isAuthenticated } from "@/lib/auth"
import { FileText, Loader2, CheckCircle2, XCircle, ShieldCheck } from "lucide-react"

function VerificationContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get("token")

  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleVerify = async () => {
    if (!token) return
    setLoading(true)
    setError(null)

    try {
      const response = await authService.verifyEmail(token)
      const { token: accessToken, refresh_token, username, email, profile_image } = response.data
      const userData = { username, email, profileImage: profile_image }
      setAuth(accessToken, refresh_token, userData)
      setVerified(true)
      // Already logged in after verify → go to frontend
      window.location.href = FRONTEND_URL
    } catch (err: any) {
      setError(err.response?.data?.message || "Verification failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <>
        <XCircle className="h-12 w-12 text-destructive mx-auto" />
        <h3 className="text-lg font-semibold mt-4">Invalid Link</h3>
        <p className="text-sm text-muted-foreground mt-2">
          No verification token found. Please check your email for the correct link.
        </p>
        <Link href="/signup">
          <Button variant="outline" className="mt-6">Go to Sign Up</Button>
        </Link>
      </>
    )
  }

  if (verified) {
    return (
      <>
        <CheckCircle2 className="h-14 w-14 text-green-600 mx-auto" />
        <h3 className="text-xl font-semibold mt-4">Email Verified!</h3>
        <p className="text-sm text-muted-foreground mt-2">
          Your account has been verified successfully. Redirecting...
        </p>
        <Button
          className="mt-6 w-full"
          onClick={() => window.location.href = FRONTEND_URL}
        >
          Continue to Dashboard
        </Button>
      </>
    )
  }

  return (
    <>
      <ShieldCheck className="h-14 w-14 text-primary mx-auto" />
      <h3 className="text-xl font-semibold mt-4">Verify Your Email</h3>
      <p className="text-sm text-muted-foreground mt-2">
        Click the button below to verify your email address and activate your account.
      </p>

      {error && (
        <div className="bg-destructive/10 text-destructive text-sm px-4 py-3 rounded-md mt-4">
          {error}
        </div>
      )}

      <Button onClick={handleVerify} className="mt-6 w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Verifying...
          </>
        ) : (
          "Verify My Email"
        )}
      </Button>

      {/* Not logged in → go to admin login */}
      <p className="text-center text-sm text-muted-foreground mt-4">
        Already verified?{" "}
        <Link href="/login" className="text-primary hover:underline font-medium">
          Login
        </Link>
      </p>
    </>
  )
}

export default function AccountVerificationPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PDF API Hub</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="sr-only">Account Verification</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <Suspense fallback={
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            }>
              <VerificationContent />
            </Suspense>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}