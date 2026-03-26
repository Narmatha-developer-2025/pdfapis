"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiKeyService, ADMIN_URL } from "@/lib/api"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import {
  FileText,
  Plus,
  Key,
  Trash2,
  XCircle,
  Eye,
  EyeOff,
  Copy,
  CheckCircle2,
  LogOut,
  ExternalLink,
  CreditCard,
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

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000"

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

interface ApiKey {
  id: number
  api_key: string
  name: string
  description: string
  active: boolean
  created_at: string
  expires_at?: string
}

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewKeyForm, setShowNewKeyForm] = useState(false)
  const [visibleKeys, setVisibleKeys] = useState<Set<number>>(new Set())
  const [copiedKey, setCopiedKey] = useState<number | null>(null)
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
      window.location.href = `${ADMIN_URL}/login`
      return
    }
    const user = getUser()
    if (user) {
      setUsername(user.username)
      setProfileImage(user.profileImage || null)
    }
    loadApiKeys()
  }, [])

  const handleLogout = () => {
    clearAuth()
    window.location.href = `${ADMIN_URL}/login?logout=true`
  }

  const loadApiKeys = async () => {
    try {
      const response = await apiKeyService.getAll()
      setApiKeys(response.data.data)
    } catch (error) {
      console.error("Failed to load API keys:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateKey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
    }
    try {
      await apiKeyService.create(data)
      setShowNewKeyForm(false)
      loadApiKeys()
      ;(e.target as HTMLFormElement).reset()
    } catch (error) {
      console.error("Failed to create API key:", error)
    }
  }

  const handleRevoke = async (id: number) => {
    if (!confirm("Are you sure you want to revoke this API key?")) return
    try {
      await apiKeyService.revoke(id)
      loadApiKeys()
    } catch (error) {
      console.error("Failed to revoke API key:", error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this API key? This action cannot be undone.")) return
    try {
      await apiKeyService.delete(id)
      loadApiKeys()
    } catch (error) {
      console.error("Failed to delete API key:", error)
    }
  }

  const toggleKeyVisibility = (id: number) => {
    setVisibleKeys((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) newSet.delete(id)
      else newSet.add(id)
      return newSet
    })
  }

  const copyToClipboard = (apiKey: string, id: number) => {
    navigator.clipboard.writeText(apiKey)
    setCopiedKey(id)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const maskApiKey = (key: string) => {
    if (!key) return "••••••••••••"
    return key.substring(0, 8) + "•".repeat(20) + key.substring(key.length - 4)
  }

  const closeSidebar = () => setSidebarOpen(false)

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2" onClick={closeSidebar}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            📄
          </div>
          <span style={{ fontWeight: 800, fontSize: "20px", letterSpacing: "-0.5px" }}>
            <span style={{ color: "#111827" }}>pdf</span>
            <span style={{ color: "#22c55e" }}>apihub</span>
          </span>
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <Link
          href="/keys"
          onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-green-50 text-green-700"
        >
          <Key className="h-4 w-4 flex-shrink-0 text-green-600" />
          API Keys
        </Link>

        <Link
          href="/credits"
          onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group"
        >
          <CreditCard className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Credits
        </Link>

        <Link
          href="/purchase"
          onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group"
        >
          <CreditCard className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Purchase
        </Link>

        <a
          href={FRONTEND_URL + "/docs"}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group"
        >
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
            {toolsOpen ? (
              <ChevronDown className="h-3.5 w-3.5 opacity-50" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            )}
          </button>

          {toolsOpen && (
            <div className="mt-1 ml-3 pl-4 border-l-2 border-gray-100 space-y-0.5">
              {toolsMenu.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={closeSidebar}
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

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-2">
        {username && (
          <div className="flex items-center gap-2 px-3 py-2">
            {profileImage ? (
              <img
                src={profileImage}
                alt={username || ""}
                className="h-8 w-8 rounded-full object-cover border-2 border-green-500 flex-shrink-0"
              />
            ) : (
              <span
                className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}
              >
                {username?.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="text-sm font-medium text-gray-700 truncate">{username}</span>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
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

      {/* ── Mobile: backdrop overlay ── */}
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
        {/* Close button inside sidebar */}
        <button
          onClick={closeSidebar}
          className="absolute top-4 right-4 p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors z-10"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>

        <SidebarContent />
      </aside>

      {/* ── Main content area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Mobile top bar ── */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2">
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 7,
                background: "linear-gradient(135deg, #22c55e, #16a34a)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
              }}
            >
              📄
            </div>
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
                API Keys
              </h1>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Manage your API keys for accessing PDF processing endpoints
              </p>
            </div>
            <Button
              onClick={() => setShowNewKeyForm(!showNewKeyForm)}
              className="flex-shrink-0"
            >
              <Plus className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Create New Key</span>
              <span className="sm:hidden">New Key</span>
            </Button>
          </div>

          {/* New key form */}
          {showNewKeyForm && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Create New API Key</CardTitle>
                <CardDescription>
                  Generate a new API key to access the PDF processing APIs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateKey} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="My Application"
                      required
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description (optional)</Label>
                    <Input
                      id="description"
                      name="description"
                      placeholder="API key for production use"
                      className="mt-2"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button type="submit">
                      <Key className="mr-2 h-4 w-4" />
                      Generate Key
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowNewKeyForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Loading state */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading API keys...</p>
            </div>

          /* Empty state */
          ) : apiKeys.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No API Keys Yet</h3>
                <p className="text-muted-foreground mb-4 text-sm">
                  Create your first API key to start using the PDF processing APIs
                </p>
                <Button onClick={() => setShowNewKeyForm(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create API Key
                </Button>
              </CardContent>
            </Card>

          /* Keys list */
          ) : (
            <div className="grid gap-4">
              {apiKeys.map((key) => (
                <Card key={key.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <CardTitle className="flex items-center gap-2 flex-wrap text-base">
                          <span className="truncate">{key.name}</span>
                          {!key.active && (
                            <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded flex-shrink-0">
                              Revoked
                            </span>
                          )}
                        </CardTitle>
                        <CardDescription className="mt-0.5 text-xs">
                          {key.description || "No description"}
                        </CardDescription>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-1.5 flex-shrink-0">
                        {key.active && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRevoke(key.id)}
                            className="hidden sm:flex"
                          >
                            <XCircle className="h-4 w-4 mr-1.5" />
                            Revoke
                          </Button>
                        )}
                        {/* Mobile: icon-only revoke */}
                        {key.active && (
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleRevoke(key.id)}
                            className="sm:hidden h-8 w-8"
                            title="Revoke key"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="destructive"
                          onClick={() => handleDelete(key.id)}
                          className="h-8 w-8"
                          title="Delete key"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-0">
                    {/* API key display */}
                    <div>
                      <Label className="text-xs text-muted-foreground">API Key</Label>
                      <div className="flex items-center gap-1.5 mt-1">
                        <code className="flex-1 bg-muted px-3 py-2 rounded text-xs font-mono overflow-x-auto min-w-0 block">
                          {visibleKeys.has(key.id) ? key.api_key : maskApiKey(key.api_key)}
                        </code>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => toggleKeyVisibility(key.id)}
                          className="h-8 w-8 flex-shrink-0"
                          title={visibleKeys.has(key.id) ? "Hide key" : "Show key"}
                        >
                          {visibleKeys.has(key.id) ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => copyToClipboard(key.api_key, key.id)}
                          className="h-8 w-8 flex-shrink-0"
                          title="Copy key"
                        >
                          {copiedKey === key.id ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Created</p>
                        <p className="text-sm mt-0.5">{formatDate(key.created_at)}</p>
                      </div>
                      {key.expires_at && (
                        <div>
                          <p className="text-xs text-muted-foreground">Expires</p>
                          <p className="text-sm mt-0.5">{formatDate(key.expires_at)}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}