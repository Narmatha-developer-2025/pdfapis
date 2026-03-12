"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { pdfService, downloadFile, authService } from "@/lib/api"
import { isAuthenticated, getUser, getRefreshToken, clearAuth } from "@/lib/auth"
import { formatBytes } from "@/lib/utils"
import {
  FileText,
  Upload,
  Download,
  Loader2,
  CheckCircle2,
  XCircle,
  FileCheck,
  LogOut,
  User
} from "lucide-react"

export default function ToolsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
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
  }, [router])

  const handleLogout = async () => {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try { await authService.logout(refreshToken) } catch {}
    }
    clearAuth()
    router.push("/login")
  }
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleMerge = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const files = formData.getAll('files') as File[]

    try {
      const response = await pdfService.merge(files)
      setResult(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to merge PDFs')
    } finally {
      setLoading(false)
    }
  }

  const handleSplit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const pagesPerSplit = parseInt(formData.get('pagesPerSplit') as string)

    try {
      const response = await pdfService.split(file, pagesPerSplit)
      setResult(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to split PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleCompress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const quality = formData.get('quality') as string

    try {
      const response = await pdfService.compress(file, quality)
      setResult(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to compress PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleWatermark = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const text = formData.get('text') as string
    const opacity = parseFloat(formData.get('opacity') as string)
    const fontSize = parseInt(formData.get('fontSize') as string)
    const rotation = parseFloat(formData.get('rotation') as string)

    try {
      const response = await pdfService.watermark(file, text, { opacity, fontSize, rotation })
      setResult(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add watermark')
    } finally {
      setLoading(false)
    }
  }

  const handleEncrypt = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const password = formData.get('password') as string
    const allowPrinting = formData.get('allowPrinting') === 'on'
    const allowCopying = formData.get('allowCopying') === 'on'

    try {
      const response = await pdfService.encrypt(file, password, { allowPrinting, allowCopying })
      setResult(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to encrypt PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleDecrypt = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const password = formData.get('password') as string

    try {
      const response = await pdfService.decrypt(file, password)
      setResult(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to decrypt PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = (url: string, filename: string) => {
    downloadFile(url, filename)
  }

  const ResultDisplay = () => {
    if (!result && !error) return null

    return (
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {error ? (
              <>
                <XCircle className="h-5 w-5 text-destructive" />
                Error
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                Success
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-destructive">{error}</p>
          ) : Array.isArray(result) ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Generated {result.length} file(s)
              </p>
              {result.map((file: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">{file.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatBytes(file.fileSizeBytes)} • {file.pageCount} pages • {file.processingTime}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleDownload(file.downloadUrl, file.fileName)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <FileCheck className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">{result.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(result.fileSizeBytes)} • {result.pageCount} pages • {result.processingTime}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleDownload(result.downloadUrl, result.fileName)}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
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
            <Link href="/docs" className="text-sm font-medium hover:text-primary transition-colors">
              Documentation
            </Link>
            <Link href="/keys">
              <Button variant="outline">API Keys</Button>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">PDF Processing Tools</h1>
          <p className="text-muted-foreground mt-2">
            Process your PDF files with our powerful tools. All operations are performed securely.
          </p>
        </div>

        <Tabs defaultValue="merge" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="merge">Merge</TabsTrigger>
            <TabsTrigger value="split">Split</TabsTrigger>
            <TabsTrigger value="compress">Compress</TabsTrigger>
            <TabsTrigger value="watermark">Watermark</TabsTrigger>
            <TabsTrigger value="encrypt">Encrypt</TabsTrigger>
            <TabsTrigger value="decrypt">Decrypt</TabsTrigger>
          </TabsList>

          {/* Merge Tab */}
          <TabsContent value="merge">
            <Card>
              <CardHeader>
                <CardTitle>Merge PDFs</CardTitle>
                <CardDescription>
                  Combine multiple PDF files into a single document
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleMerge} className="space-y-4">
                  <div>
                    <Label htmlFor="merge-files">Select PDF Files (2 or more)</Label>
                    <Input
                      id="merge-files"
                      name="files"
                      type="file"
                      accept=".pdf"
                      multiple
                      required
                      className="mt-2"
                    />
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Merge PDFs
                      </>
                    )}
                  </Button>
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Split Tab */}
          <TabsContent value="split">
            <Card>
              <CardHeader>
                <CardTitle>Split PDF</CardTitle>
                <CardDescription>
                  Divide a PDF into multiple documents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSplit} className="space-y-4">
                  <div>
                    <Label htmlFor="split-file">Select PDF File</Label>
                    <Input
                      id="split-file"
                      name="file"
                      type="file"
                      accept=".pdf"
                      required
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pagesPerSplit">Pages per split</Label>
                    <Input
                      id="pagesPerSplit"
                      name="pagesPerSplit"
                      type="number"
                      min="1"
                      defaultValue="1"
                      required
                      className="mt-2"
                    />
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Split PDF
                      </>
                    )}
                  </Button>
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compress Tab */}
          <TabsContent value="compress">
            <Card>
              <CardHeader>
                <CardTitle>Compress PDF</CardTitle>
                <CardDescription>
                  Reduce PDF file size while maintaining quality
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCompress} className="space-y-4">
                  <div>
                    <Label htmlFor="compress-file">Select PDF File</Label>
                    <Input
                      id="compress-file"
                      name="file"
                      type="file"
                      accept=".pdf"
                      required
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="quality">Quality</Label>
                    <select
                      id="quality"
                      name="quality"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background mt-2"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM" selected>Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Compress PDF
                      </>
                    )}
                  </Button>
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Watermark Tab */}
          <TabsContent value="watermark">
            <Card>
              <CardHeader>
                <CardTitle>Add Watermark</CardTitle>
                <CardDescription>
                  Add custom text watermark to your PDF
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWatermark} className="space-y-4">
                  <div>
                    <Label htmlFor="watermark-file">Select PDF File</Label>
                    <Input
                      id="watermark-file"
                      name="file"
                      type="file"
                      accept=".pdf"
                      required
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="text">Watermark Text</Label>
                    <Input
                      id="text"
                      name="text"
                      type="text"
                      placeholder="CONFIDENTIAL"
                      required
                      className="mt-2"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="opacity">Opacity</Label>
                      <Input
                        id="opacity"
                        name="opacity"
                        type="number"
                        min="0"
                        max="1"
                        step="0.1"
                        defaultValue="0.3"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="fontSize">Font Size</Label>
                      <Input
                        id="fontSize"
                        name="fontSize"
                        type="number"
                        min="10"
                        max="200"
                        defaultValue="50"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="rotation">Rotation (°)</Label>
                      <Input
                        id="rotation"
                        name="rotation"
                        type="number"
                        min="0"
                        max="360"
                        defaultValue="45"
                        className="mt-2"
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Add Watermark
                      </>
                    )}
                  </Button>
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Encrypt Tab */}
          <TabsContent value="encrypt">
            <Card>
              <CardHeader>
                <CardTitle>Encrypt PDF</CardTitle>
                <CardDescription>
                  Secure your PDF with password protection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEncrypt} className="space-y-4">
                  <div>
                    <Label htmlFor="encrypt-file">Select PDF File</Label>
                    <Input
                      id="encrypt-file"
                      name="file"
                      type="file"
                      accept=".pdf"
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
                      required
                      className="mt-2"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" name="allowPrinting" />
                      <span className="text-sm">Allow Printing</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" name="allowCopying" />
                      <span className="text-sm">Allow Copying</span>
                    </label>
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Encrypt PDF
                      </>
                    )}
                  </Button>
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Decrypt Tab */}
          <TabsContent value="decrypt">
            <Card>
              <CardHeader>
                <CardTitle>Decrypt PDF</CardTitle>
                <CardDescription>
                  Remove password protection from your PDF
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleDecrypt} className="space-y-4">
                  <div>
                    <Label htmlFor="decrypt-file">Select PDF File</Label>
                    <Input
                      id="decrypt-file"
                      name="file"
                      type="file"
                      accept=".pdf"
                      required
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="decrypt-password">Password</Label>
                    <Input
                      id="decrypt-password"
                      name="password"
                      type="password"
                      required
                      className="mt-2"
                    />
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Decrypt PDF
                      </>
                    )}
                  </Button>
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
