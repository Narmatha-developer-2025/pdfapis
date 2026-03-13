"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useClerk } from "@clerk/nextjs"
import { apiKeyService, authService } from "@/lib/api"
import { isAuthenticated, getUser, getRefreshToken, clearAuth } from "@/lib/auth"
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
  User
} from "lucide-react"

interface ApiKey {
  id: number
  apiKey: string
  name: string
  description: string
  active: boolean
  requestCount: number
  requestLimit: number
  createdAt: string
  lastUsedAt: string
  expiresAt?: string
}

export default function ApiKeysPage() {
  const router = useRouter()
  const { signOut } = useClerk()
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewKeyForm, setShowNewKeyForm] = useState(false)
  const [visibleKeys, setVisibleKeys] = useState<Set<number>>(new Set())
  const [copiedKey, setCopiedKey] = useState<number | null>(null)
  const [username, setUsername] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login")
      return
    }
    const user = getUser()
    if (user) {
      setUsername(user.username)
    }
    loadApiKeys()
  }, [router])

  const handleLogout = async () => {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try { await authService.logout(refreshToken) } catch {}
    }
    clearAuth()
    try { await signOut() } catch {}
    router.push("/login")
  }

  const loadApiKeys = async () => {
    try {
      const response = await apiKeyService.getAll()
      setApiKeys(response.data.data)
    } catch (error) {
      console.error('Failed to load API keys:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateKey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      requestLimit: parseInt(formData.get('requestLimit') as string) || 1000,
    }

    try {
      await apiKeyService.create(data)
      setShowNewKeyForm(false)
      loadApiKeys()
      ;(e.target as HTMLFormElement).reset()
    } catch (error) {
      console.error('Failed to create API key:', error)
    }
  }

  const handleRevoke = async (id: number) => {
    if (!confirm('Are you sure you want to revoke this API key?')) return

    try {
      await apiKeyService.revoke(id)
      loadApiKeys()
    } catch (error) {
      console.error('Failed to revoke API key:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) return

    try {
      await apiKeyService.delete(id)
      loadApiKeys()
    } catch (error) {
      console.error('Failed to delete API key:', error)
    }
  }

  const toggleKeyVisibility = (id: number) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const copyToClipboard = (apiKey: string, id: number) => {
    navigator.clipboard.writeText(apiKey)
    setCopiedKey(id)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const maskApiKey = (key: string) => {
    return key.substring(0, 8) + '•'.repeat(20) + key.substring(key.length - 4)
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PDF API Hub</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/tools" className="text-sm font-medium hover:text-primary transition-colors">
              Tools
            </Link>
            <Link href="/docs" className="text-sm font-medium hover:text-primary transition-colors">
              Documentation
            </Link>
            {username && (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  {username}
                </span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
            <p className="text-muted-foreground mt-2">
              Manage your API keys for accessing PDF processing endpoints
            </p>
          </div>
          <Button onClick={() => setShowNewKeyForm(!showNewKeyForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Create New Key
          </Button>
        </div>

        {/* Create New Key Form */}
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
                <div>
                  <Label htmlFor="requestLimit">Request Limit</Label>
                  <Input
                    id="requestLimit"
                    name="requestLimit"
                    type="number"
                    defaultValue="1000"
                    min="1"
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Maximum number of requests allowed for this key
                  </p>
                </div>
                <div className="flex gap-2">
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

        {/* API Keys List */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading API keys...</p>
          </div>
        ) : apiKeys.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No API Keys Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first API key to start using the PDF processing APIs
              </p>
              <Button onClick={() => setShowNewKeyForm(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create API Key
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {apiKeys.map((key) => (
              <Card key={key.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {key.name}
                        {!key.active && (
                          <span className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded">
                            Revoked
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription>{key.description || 'No description'}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      {key.active && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRevoke(key.id)}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Revoke
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(key.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* API Key Display */}
                  <div>
                    <Label className="text-xs">API Key</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="flex-1 bg-muted px-3 py-2 rounded text-sm font-mono">
                        {visibleKeys.has(key.id) ? key.apiKey : maskApiKey(key.apiKey)}
                      </code>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => toggleKeyVisibility(key.id)}
                      >
                        {visibleKeys.has(key.id) ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => copyToClipboard(key.apiKey, key.id)}
                      >
                        {copiedKey === key.id ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Usage Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Requests Used</p>
                      <p className="text-lg font-semibold">
                        {key.requestCount.toLocaleString()} / {key.requestLimit.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Usage</p>
                      <div className="text-lg font-semibold">
                        {Math.round((key.requestCount / key.requestLimit) * 100)}%
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="text-sm">{formatDate(key.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Last Used</p>
                      <p className="text-sm">{formatDate(key.lastUsedAt)}</p>
                    </div>
                  </div>

                  {/* Usage Bar */}
                  <div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min((key.requestCount / key.requestLimit) * 100, 100)}%`
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
