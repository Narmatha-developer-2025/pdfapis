'use client'

import React from 'react'
import Link from 'next/link'
import { useSignIn } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

export default function ForgotPasswordPage() {
  const { signIn, errors, fetchStatus } = useSignIn()
  const router = useRouter()

  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [code, setCode] = React.useState('')
  const [codeSent, setCodeSent] = React.useState(false)

  async function sendCode(e: React.FormEvent) {
    e.preventDefault()

    const { error: createError } = await signIn.create({
      identifier: email,
    })

    if (createError) {
      console.error(JSON.stringify(createError, null, 2))
      return
    }

    const { error: sendCodeError } = await signIn.resetPasswordEmailCode.sendCode()

    if (sendCodeError) {
      console.error(JSON.stringify(sendCodeError, null, 2))
      return
    }

    setCodeSent(true)
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault()

    const { error } = await signIn.resetPasswordEmailCode.verifyCode({
      code,
    })

    if (error) {
      console.error(JSON.stringify(error, null, 2))
      return
    }
  }

  async function submitNewPassword(e: React.FormEvent) {
    e.preventDefault()

    const { error } = await signIn.resetPasswordEmailCode.submitPassword({
      password,
    })

    if (error) {
      console.error(JSON.stringify(error, null, 2))
      return
    }

    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: async ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session.currentTask)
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
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="h-16 sticky top-0 z-50 w-full border-b bg-white">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{
                width: 34, height: 34, borderRadius: 8,
                background: "linear-gradient(135deg, #22c55e, #16a34a)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
              }}>📄</div>
              <span style={{ fontWeight: 800, fontSize: "20px", letterSpacing: "-0.5px" }}>
                <span style={{ color: "#111827" }}>pdf</span>
                <span style={{ color: "#22c55e" }}>apihub</span>
              </span>
            </div>
          </Link>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-7">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Forgot Password?</h1>
            <p className="text-sm text-muted-foreground">
              {!codeSent 
                ? "Enter your email to receive a reset code" 
                : signIn.status !== 'needs_new_password'
                ? "Enter the code sent to your email"
                : "Enter your new password"}
            </p>
          </div>

          {!codeSent && (
            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-2"
                />
                {errors.fields?.identifier && (
                  <p className="text-destructive text-sm mt-1">{errors.fields.identifier.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={fetchStatus === 'fetching'}>
                {fetchStatus === 'fetching' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Send reset code
              </Button>
              <div className="text-center">
                <Link href="/login" className="text-sm text-primary hover:underline">
                  Back to login
                </Link>
              </div>
            </form>
          )}

          {codeSent && signIn.status !== 'needs_new_password' && (
            <form onSubmit={verifyCode} className="space-y-4">
              <div>
                <Label htmlFor="code">Reset code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  className="mt-2"
                />
                {errors.fields?.code && (
                  <p className="text-destructive text-sm mt-1">{errors.fields.code.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={fetchStatus === 'fetching'}>
                {fetchStatus === 'fetching' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Verify code
              </Button>
            </form>
          )}

          {signIn.status === 'needs_new_password' && (
            <form onSubmit={submitNewPassword} className="space-y-4">
              <div>
                <Label htmlFor="password">New password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-2"
                />
                {errors.fields?.password && (
                  <p className="text-destructive text-sm mt-1">{errors.fields.password.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={fetchStatus === 'fetching'}>
                {fetchStatus === 'fetching' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Set new password
              </Button>
            </form>
          )}
        </div>
        </div>
        </div>)}