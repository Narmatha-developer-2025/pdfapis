"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import { apiKeyService, creditService, ADMIN_URL } from "@/lib/api"
 import { useClerk } from "@clerk/nextjs"
import {
  FileText,
  Key,
  CreditCard,
  Activity,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Wrench,
  ChevronDown,
  ChevronRight,
  FilePlus,
  Search,
  Combine,
  Scissors,
  Archive,
  Lock,
  Unlock,
  Stamp,
  Image,
  FileImage,
} from "lucide-react"

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

const toolsMenu = [
  { label: "Generate PDF",   href: "/tools/generate-pdf",    icon: FilePlus },
  { label: "Parse & Extract",href: "/tools/parse-extract",   icon: Search },
  { label: "Merge PDF",      href: "/tools/merge-pdf",       icon: Combine },
  { label: "Split PDF",      href: "/tools/split-pdf",       icon: Scissors },
  { label: "Compress PDF",   href: "/tools/compress-pdf",    icon: Archive },
  { label: "Lock PDF",       href: "/tools/lock-pdf",        icon: Lock },
  { label: "Unlock PDF",     href: "/tools/unlock-pdf",      icon: Unlock },
  { label: "Add Watermark",  href: "/tools/watermark-pdf",   icon: Stamp },
  { label: "PDF to Image",   href: "/tools/pdf-to-image",    icon: Image },
  { label: "Image to PDF",   href: "/tools/image-to-pdf",    icon: FileImage },
]

export default function AdminHomePage() {
  const router = useRouter()
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [stats, setStats] = useState({ keys: 0, balance: 0 })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login")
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


const { signOut } = useClerk()

const handleLogout = async () => {
  try {
    // 1. Clear your custom auth
    clearAuth()

    // 2. Sign out from Clerk and redirect
    await signOut({
      redirectUrl: "/login?logout=true",
    })
  } catch (error) {
    console.error("Logout error:", error)

    // fallback (just in case)
    window.location.href = "/login?logout=true"
  }
}

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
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
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <Link href="/keys" onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <Key className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          API Keys
        </Link>
        <Link href="/credits" onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <CreditCard className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Credits
        </Link>
        <Link href="/purchase" onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <CreditCard className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Purchase
        </Link>
        <a href={FRONTEND_URL + '/docs'} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <FileText className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Docs
          <ExternalLink className="h-3 w-3 ml-auto opacity-50" />
        </a>

        {/* Tools with submenu */}
        <div>
          <button
            onClick={() => setToolsOpen(!toolsOpen)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group"
          >
            <Wrench className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
            <span className="flex-1 text-left">Tools</span>
            {toolsOpen
              ? <ChevronDown className="h-3.5 w-3.5 opacity-50" />
              : <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            }
          </button>

          {toolsOpen && (
            <div className="mt-1 ml-3 pl-4 border-l-2 border-gray-100 space-y-0.5">
              {toolsMenu.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 hover:bg-green-50 hover:text-green-700 transition-colors group"
                >
                  <Icon className="h-3.5 w-3.5 flex-shrink-0 group-hover:text-green-600" />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* User + Logout at bottom */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-2">
        {username && (
          <div className="flex items-center gap-2 px-3 py-2">
            {profileImage ? (
              <img src={profileImage} alt={username || ''} className="h-8 w-8 rounded-full object-cover border-2 border-green-500 flex-shrink-0" />
            ) : (
              <span className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}>
                {username?.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="text-sm font-medium text-gray-700 truncate">{username}</span>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-600 transition-colors"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Logout
        </button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 flex flex-col bg-white border-r border-gray-200 transform transition-transform duration-300 md:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1 rounded-md text-gray-400 hover:text-gray-600">
          <X className="h-5 w-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2">
            <div style={{
              width: 30, height: 30, borderRadius: 7,
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14
            }}>📄</div>
            <span style={{ fontWeight: 800, fontSize: "18px", letterSpacing: "-0.5px" }}>
              <span style={{ color: "#111827" }}>pdf</span>
              <span style={{ color: "#22c55e" }}>apihub</span>
            </span>
          </Link>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 container py-8 px-4 md:px-8">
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
                    <Key className="h-5 w-5 text-green-600" />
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
    </div>
  )
}