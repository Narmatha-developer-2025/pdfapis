"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { creditService, FRONTEND_URL } from "@/lib/api"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import {
  FileText,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  LogOut,
  ExternalLink,
  Plus,
  Key,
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

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"

const toolsMenu = [
  { label: "Generate PDF",    href: "/tools/generate-pdf",   icon: FilePlus },
  { label: "Parse & Extract", href: "/tools/parse-extract",  icon: Search },
  { label: "Merge PDF",       href: "/tools/merge-pdf",      icon: Combine },
  { label: "Split PDF",       href: "/tools/split-pdf",      icon: Scissors },
  { label: "Compress PDF",    href: "/tools/compress-pdf",   icon: Archive },
  { label: "Lock PDF",        href: "/tools/lock-pdf",       icon: Lock },
  { label: "Unlock PDF",      href: "/tools/unlock-pdf",     icon: Unlock },
  { label: "Add Watermark",   href: "/tools/watermark-pdf",  icon: Stamp },
  { label: "PDF to Image",    href: "/tools/pdf-to-image",   icon: Image },
  { label: "Image to PDF",    href: "/tools/image-to-pdf",   icon: FileImage },
]

interface CreditBalance {
  balance: number
  totalPurchased: number
  totalUsed: number
}

interface CreditTransaction {
  id: number
  amount: number
  transactionType: string
  serviceName: string
  description: string
  createdAt: string
}

export default function CreditsPage() {
  const [balance, setBalance] = useState<CreditBalance | null>(null)
  const [transactions, setTransactions] = useState<CreditTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [sidebarOpen])

  useEffect(() => {
    if (!isAuthenticated()) {
      window.location.href = `${FRONTEND_URL}/login`
      return
    }
    const user = getUser()
    if (user) {
      setUsername(user.username)
      setProfileImage(user.profileImage || null)
    }
    loadCredits()
  }, [])

  const loadCredits = async () => {
    try {
      const [balanceRes, txRes] = await Promise.allSettled([
        creditService.getBalance(),
        creditService.getTransactions(),
      ])
      if (balanceRes.status === "fulfilled") setBalance(balanceRes.value.data.data)
      if (txRes.status === "fulfilled") setTransactions(txRes.value.data.data || [])
    } catch (error) {
      console.error("Failed to load credits:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    clearAuth()
    window.location.href = `${FRONTEND_URL}/login?logout=true`
  }

  const closeSidebar = () => setSidebarOpen(false)

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2" onClick={closeSidebar}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
          }}>📄</div>
          <span style={{ fontWeight: 800, fontSize: "20px", letterSpacing: "-0.5px" }}>
            <span style={{ color: "#111827" }}>pdf</span>
            <span style={{ color: "#22c55e" }}>apihub</span>
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <Link href="/keys" onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <Key className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          API Keys
        </Link>

        <Link href="/credits" onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-green-50 text-green-700">
          <CreditCard className="h-4 w-4 flex-shrink-0 text-green-600" />
          Credits
        </Link>

        <Link href="/purchase" onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <CreditCard className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Purchase
        </Link>

        <a href={FRONTEND_URL + "/docs"} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <FileText className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Docs
          <ExternalLink className="h-3 w-3 ml-auto opacity-50" />
        </a>

        {/* Tools submenu */}
        <div>
          <button
            onClick={() => setToolsOpen(!toolsOpen)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group"
          >
            <Wrench className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
            <span className="flex-1 text-left">Tools</span>
            {toolsOpen
              ? <ChevronDown className="h-3.5 w-3.5 opacity-50" />
              : <ChevronRight className="h-3.5 w-3.5 opacity-50" />}
          </button>
          {toolsOpen && (
            <div className="mt-1 ml-3 pl-4 border-l-2 border-gray-100 space-y-0.5">
              {toolsMenu.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} onClick={closeSidebar}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 hover:bg-green-50 hover:text-green-700 transition-colors group">
                  <Icon className="h-3.5 w-3.5 flex-shrink-0 group-hover:text-green-600" />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-2">
        {username && (
          <div className="flex items-center gap-2 px-3 py-2">
            {profileImage ? (
              <img src={profileImage} alt={username || ""} className="h-8 w-8 rounded-full object-cover border-2 border-green-500 flex-shrink-0" />
            ) : (
              <span className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}>
                {username?.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="text-sm font-medium text-gray-700 truncate">{username}</span>
          </div>
        )}
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors">
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Logout
        </button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200 sticky top-0 h-screen z-30">
        <SidebarContent />
      </aside>

      {/* ── Mobile: backdrop ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile: slide-in sidebar ── */}
      <aside
        className={[
          "fixed top-0 left-0 z-50 h-full w-64",
          "flex flex-col bg-white border-r border-gray-200",
          "transition-transform duration-300 ease-in-out",
          "md:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        aria-label="Navigation"
      >
        <button
          onClick={closeSidebar}
          className="absolute top-4 right-4 p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors z-10"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Mobile top bar ── */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2">
            <div style={{
              width: 30, height: 30, borderRadius: 7,
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
            }}>📄</div>
            <span style={{ fontWeight: 800, fontSize: "18px", letterSpacing: "-0.5px" }}>
              <span style={{ color: "#111827" }}>pdf</span>
              <span style={{ color: "#22c55e" }}>apihub</span>
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 container py-8 px-4 md:px-8 max-w-4xl mx-auto w-full">

          {/* Page header */}
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">
                Credits & Usage
              </h1>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Monitor your credit balance and transaction history
              </p>
            </div>
            <Link href="/purchase" className="flex-shrink-0">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Buy Credits</span>
                <span className="sm:hidden">Buy</span>
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading credits...</p>
            </div>
          ) : (
            <>
              {/* Stats cards */}
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-primary">
                      {(balance?.balance || 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Credits available</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Purchased</CardTitle>
                    <ArrowUpRight className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                      {(balance?.totalPurchased || 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Credits purchased</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Used</CardTitle>
                    <ArrowDownRight className="h-4 w-4 text-orange-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-orange-600">
                      {(balance?.totalUsed || 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Credits consumed</p>
                  </CardContent>
                </Card>
              </div>

              {/* Transaction history */}
              <Card>
                <CardHeader>
                  <CardTitle>Transaction History</CardTitle>
                  <CardDescription>Recent credit transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  {transactions.length === 0 ? (
                    <div className="text-center py-8">
                      <CreditCard className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground text-sm">No transactions yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {transactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-3 border rounded-lg gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {tx.transactionType === "CREDIT"
                              ? <ArrowUpRight className="h-4 w-4 text-green-600 flex-shrink-0" />
                              : <ArrowDownRight className="h-4 w-4 text-orange-600 flex-shrink-0" />}
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">
                                {tx.serviceName || tx.description}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(tx.createdAt)}
                              </p>
                            </div>
                          </div>
                          <span className={[
                            "font-semibold text-sm flex-shrink-0",
                            tx.transactionType === "CREDIT" ? "text-green-600" : "text-orange-600",
                          ].join(" ")}>
                            {tx.transactionType === "CREDIT" ? "+" : "-"}{Math.abs(tx.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </main>
      </div>
    </div>
  )
}