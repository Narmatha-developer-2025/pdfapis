"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import { apiKeyService, creditService, ADMIN_URL } from "@/lib/api"
import {
  FileText,
  Key,
  CreditCard,
  Activity,
  LogOut,
  ExternalLink,
} from "lucide-react"

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

export default function AdminHomePage() {
  const router = useRouter()
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [stats, setStats] = useState({ keys: 0, balance: 0 })

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login")  // login is now in admin
      return
    }
    const user = getUser()
    if (user) {
      setUsername(user.username)
      setProfileImage(user.profileImage || null)
    }
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [keysRes, creditsRes] = await Promise.allSettled([
        apiKeyService.getAll(),
        creditService.getBalance(),
      ])
      setStats({
        keys: keysRes.status === 'fulfilled' ? keysRes.value.data.data?.length || 0 : 0,
        balance: creditsRes.status === 'fulfilled' ? creditsRes.value.data.data?.balance || 0 : 0,
      })
    } catch {}
  }

  const handleLogout = () => {
    clearAuth()
    router.push("/login?logout=true")  // logout stays in admin
  }

  return (
    <div className="flex flex-col min-h-screen">
    <header className="sticky top-0 z-50 w-full border-b bg-white">
  <div className="container flex h-16 items-center justify-between">
    
    {/* Logo */}
    <Link href="/" className="flex items-center gap-2">
      <div style={{
        width: 34, height: 34, borderRadius: 8,
        background: "linear-gradient(135deg, #22c55e, #16a34a)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
      }}>📄</div>
      <span style={{ fontWeight: 800, fontSize: "20px", letterSpacing: "-0.5px" }}>
        <span style={{ color: "#111827" }}>pdf</span>
        <span style={{ color: "#22c55e" }}>apihub</span>
      </span>
    </Link>

    {/* Left side nav - moved next to logo */}
    <nav className="hidden md:flex items-center gap-6 ml-8">
      <Link href="/keys" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">
        API Keys
      </Link>
      <Link href="/credits" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">
        Credits
      </Link>
      <Link href="/purchase" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">
        Purchase
      </Link>
      <a href={FRONTEND_URL + '/docs'} className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors flex items-center gap-1">
        Docs <ExternalLink className="h-3 w-3" />
      </a>
      <a href={FRONTEND_URL + '/tools'} className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors flex items-center gap-1">
        Try Now <ExternalLink className="h-3 w-3" />
      </a>
    </nav>

    {/* Right side - user info */}
    <div className="flex items-center gap-3 ml-auto">
      {username && (
        <>
          <span className="flex items-center gap-2 text-sm text-gray-600">
            {profileImage ? (
              <img src={profileImage} alt={username || ''} className="h-8 w-8 rounded-full object-cover border-2 border-green-500" />
            ) : (
              <span className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}>
                {username?.charAt(0).toUpperCase()}
              </span>
            )}
            {username}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-gray-600 hover:text-red-500 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </>
      )}
    </div>

  </div>
</header>

      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage your API keys, monitor credits, and track usage.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card className="hover:border-green-500 hover:shadow-md transition-all cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">API Keys</CardTitle>
              <Key className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.keys}</div>
              <p className="text-xs text-muted-foreground">Active keys</p>
            </CardContent>
          </Card>

          <Card className="hover:border-green-500 hover:shadow-md transition-all cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Credit Balance</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.balance.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Credits remaining</p>
            </CardContent>
          </Card>

          <Card className="hover:border-green-500 hover:shadow-md transition-all cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Active</div>
              <p className="text-xs text-muted-foreground">All systems operational</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Link href="/keys">
           <Card className="hover:border-green-500 hover:shadow-md transition-all cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5  text-green-600" />
                  Manage API Keys
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Create, view, and revoke API keys for accessing PDF processing endpoints.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/credits">
            <Card className="hover:border-green-500 hover:shadow-md transition-all cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-green-600" />
                  Credits & Usage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  View your credit balance, transaction history, and usage statistics.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/purchase">
            <Card className="hover:border-green-500 hover:shadow-md transition-all cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-green-600" />
                  Purchase Credits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Buy credits to use with your API keys. Choose from Starter, Pro, or Pro Max plans.
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  )
}
