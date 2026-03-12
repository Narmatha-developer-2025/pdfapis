"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SignIn } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { authService } from "@/lib/api"
import { setAuth } from "@/lib/auth"
import { FileText, Loader2, Mail } from "lucide-react"

const clerkAppearance = {
  elements: {
    rootBox: "w-full",
    cardBox: "shadow-none w-full",
    card: "shadow-none border-0 p-0 w-full bg-transparent",
    headerTitle: "text-xl font-bold text-foreground",
    headerSubtitle: "text-sm text-muted-foreground",
    socialButtonsBlockButton:
      "border border-input bg-background hover:bg-accent text-foreground rounded-md h-10 text-sm font-medium transition-colors",
    socialButtonsBlockButtonText: "text-sm font-medium",
    socialButtonsProviderIcon: "h-4 w-4",
    dividerLine: "bg-border",
    dividerText: "text-muted-foreground text-xs uppercase",
    formButtonPrimary:
      "bg-primary hover:bg-primary/90 text-primary-foreground rounded-md h-10 text-sm font-medium",
    formFieldLabel: "text-sm font-medium text-foreground",
    formFieldInput:
      "border border-input bg-background rounded-md h-10 px-3 text-sm ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2",
    footerActionLink: "text-primary hover:underline text-sm font-medium",
    footerActionText: "text-sm text-muted-foreground",
    identityPreviewEditButton: "text-primary hover:underline",
    formFieldAction: "text-primary hover:underline text-sm",
    alert: "bg-destructive/10 text-destructive text-sm rounded-md",
    footer: "hidden",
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

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState("")
  const [resendSuccess, setResendSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    setNeedsVerification(false)
    setResendSuccess(false)

    const formData = new FormData(e.currentTarget)
    const username = formData.get("username") as string
    const password = formData.get("password") as string

    try {
      const response = await authService.login({ username, password })
      const { token, refresh_token, username: user, email } = response.data
      setAuth(token, refresh_token, { username: user, email })
      router.push("/tools")
    } catch (err: any) {
      const data = err.response?.data
      if (data?.needs_verification) {
        setNeedsVerification(true)
        setVerificationEmail(data.email)
        setError(data.message)
      } else {
        setError(data?.message || "Failed to login. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResendVerification = async () => {
    setResending(true)
    setResendSuccess(false)
    try {
      await authService.resendVerification(verificationEmail)
      setResendSuccess(true)
      setError(null)
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to resend verification email.")
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PDF API Hub</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/docs" className="text-sm font-medium hover:text-primary transition-colors">
              Documentation
            </Link>
            <Link href="/signup">
              <Button>Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-4xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Login to your PDF API Hub account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left side - Our form */}
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-muted-foreground mb-4">Login with credentials</h3>
                {needsVerification ? (
                  <div className="space-y-3">
                    <div className="bg-orange-50 text-orange-700 text-sm px-4 py-3 rounded-md">
                      {error}
                    </div>
                    {resendSuccess && (
                      <div className="bg-green-50 text-green-700 text-sm px-4 py-3 rounded-md">
                        Verification link sent! Check your email. Link expires in 10 minutes.
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={handleResendVerification}
                      disabled={resending}
                    >
                      {resending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Mail className="mr-2 h-4 w-4" />
                          Resend Verification Link
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                      <div className="bg-destructive/10 text-destructive text-sm px-4 py-3 rounded-md">
                        {error}
                      </div>
                    )}
                    <div>
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        name="username"
                        type="text"
                        placeholder="johndoe"
                        required
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="Enter your password"
                        required
                        className="mt-2"
                      />
                    </div>
                    <div className="text-right">
                      <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Logging in...
                        </>
                      ) : (
                        "Login"
                      )}
                    </Button>
                    <p className="text-center text-sm text-muted-foreground">
                      Don&apos;t have an account?{" "}
                      <Link href="/signup" className="text-primary hover:underline font-medium">
                        Sign up
                      </Link>
                    </p>
                  </form>
                )}
              </div>

              {/* Vertical divider + Right side - Clerk Social Login */}
              <div className="relative">
                {/* Vertical divider for desktop */}
                <div className="hidden md:block absolute left-0 top-0 bottom-0">
                  <Separator orientation="vertical" className="h-full" />
                </div>
                {/* Horizontal divider for mobile */}
                <div className="md:hidden relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <Separator />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                  </div>
                </div>

                <div className="md:pl-8 space-y-1">
                  {/* <h3 className="text-sm font-medium text-muted-foreground mb-4 hidden md:block">Or continue with social login</h3> */}
                  <SignIn
                    forceRedirectUrl="/sso-callback"
                    appearance={clerkAppearance}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
