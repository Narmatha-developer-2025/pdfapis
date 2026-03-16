"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useClerk } from "@clerk/nextjs"
import { pdfService, downloadFile, authService, ADMIN_URL } from "@/lib/api"
import { isAuthenticated, getUser, getRefreshToken, clearAuth } from "@/lib/auth"
import { formatBytes } from "@/lib/utils"
import { PasswordInput } from "@/components/password-input"
import {
  FileText,
  Upload,
  Download,
  Loader2,
  CheckCircle2,
  XCircle,
  FileCheck,
  LogOut,
  Image,
  FileUp,
  Merge,
  Scissors,
  Minimize2,
  Lock,
  Unlock,
  Droplets,
  ImageIcon,
  FileSearch,
  Code,
  AlertCircle,
  Plus,
} from "lucide-react"

const TOOLS = [
  { id: "url-to-pdf", label: "URL to PDF", icon: Code, freeLimit: 3 },
  { id: "html-to-pdf", label: "HTML to PDF", icon: FileText, freeLimit: 3 },
  { id: "parse-extract", label: "Parse & Extract", icon: FileSearch, freeLimit: 2 },
  { id: "merge", label: "Merge", icon: Merge, freeLimit: 2 },
  { id: "split", label: "Split", icon: Scissors, freeLimit: 2 },
  { id: "compress", label: "Compress", icon: Minimize2, freeLimit: 3 },
  { id: "lock", label: "Lock", icon: Lock, freeLimit: 3 },
  { id: "unlock", label: "Unlock", icon: Unlock, freeLimit: 3 },
  { id: "add-watermark", label: "Add WM", icon: Droplets, freeLimit: 2 },
  { id: "pdf-to-image", label: "PDF to Image", icon: Image, freeLimit: 3 },
  { id: "image-to-pdf", label: "Image to PDF", icon: FileUp, freeLimit: 3 },
]

export default function ToolsPage() {
  const router = useRouter()
  const { signOut } = useClerk()
  const [loading, setLoading] = useState(false)
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("url-to-pdf")
  const [mergeFiles, setMergeFiles] = useState<File[]>([])
  const [imageToPdfFiles, setImageToPdfFiles] = useState<File[]>([])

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

  const resetState = () => {
    setError(null)
    setResult(null)
    setMergeFiles([])
    setImageToPdfFiles([])
  }

  const handleDownload = (url: string, filename: string) => {
    downloadFile(url, filename)
  }

  const getErrorMessage = (err: any, fallback: string) => {
    return err.response?.data?.message || fallback
  }

  // ==================== Handlers ====================

  const handlePdfToImage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const format = formData.get('format') as string
    const pages = formData.get('pages') as string || 'all'
    try {
      const response = await pdfService.pdfToImage(file, format, pages)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to convert PDF to images'))
    } finally { setLoading(false) }
  }

  const handleImageToPdf = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (imageToPdfFiles.length < 1) {
      setError('At least 1 image file is required')
      return
    }
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const pageSize = formData.get('pageSize') as string || 'fit'
    try {
      const response = await pdfService.imageToPdf(imageToPdfFiles, pageSize)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to convert images to PDF'))
    } finally { setLoading(false) }
  }

  const handleMerge = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (mergeFiles.length < 2) {
      setError('At least 2 PDF files are required for merging')
      return
    }
    setLoading(true); resetState()
    try {
      const response = await pdfService.merge(mergeFiles)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to merge PDFs'))
    } finally { setLoading(false) }
  }

  const handleSplit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const splitMode = formData.get('splitMode') as string
    const pages = formData.get('pages') as string
    const chunks = formData.get('chunks') as string
    try {
      const response = await pdfService.split(
        file,
        splitMode === 'pages' ? pages : undefined,
        splitMode === 'each' ? 'each' : undefined,
        splitMode === 'chunks' ? parseInt(chunks) : undefined,
      )
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to split PDF'))
    } finally { setLoading(false) }
  }

  const handleCompress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const quality = formData.get('quality') as string
    try {
      const response = await pdfService.compress(file, quality)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to compress PDF'))
    } finally { setLoading(false) }
  }

  const handleLock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const password = formData.get('password') as string
    try {
      const response = await pdfService.lock(file, password)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to lock PDF'))
    } finally { setLoading(false) }
  }

  const handleUnlock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const password = formData.get('password') as string
    try {
      const response = await pdfService.unlock(file, password)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to unlock PDF'))
    } finally { setLoading(false) }
  }

  const handleAddWatermark = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const text = formData.get('text') as string
    const opacity = parseFloat(formData.get('opacity') as string)
    const fontSize = parseInt(formData.get('fontSize') as string)
    const rotation = parseFloat(formData.get('rotation') as string)
    const color = formData.get('color') as string
    try {
      const response = await pdfService.addWatermark(file, text, { opacity, fontSize, rotation, color })
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to add watermark'))
    } finally { setLoading(false) }
  }

  const handleParseExtract = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const mode = formData.get('mode') as string
    const pages = formData.get('pages') as string
    try {
      const response = await pdfService.parseExtract(file, mode, pages)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to parse PDF'))
    } finally { setLoading(false) }
  }

  const handleUrlToPdf = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const request: any = {
      url: formData.get('url') as string,
      output_format: 'url',
      view_port_width: parseInt(formData.get('viewPortWidth') as string) || 1080,
      view_port_height: parseInt(formData.get('viewPortHeight') as string) || 720,
      wait_till: parseInt(formData.get('waitTill') as string) || 0,
      output_filename: (formData.get('outputFilename') as string) || undefined,
    }
    try {
      const response = await pdfService.generatePdf(request)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to generate PDF from URL'))
    } finally { setLoading(false) }
  }

  const handleHtmlToPdf = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true); resetState()
    const formData = new FormData(e.currentTarget)
    const request: any = {
      html_content: formData.get('htmlContent') as string,
      output_format: 'url',
      view_port_width: parseInt(formData.get('viewPortWidth') as string) || 1080,
      view_port_height: parseInt(formData.get('viewPortHeight') as string) || 720,
      output_filename: (formData.get('outputFilename') as string) || undefined,
    }
    const css = formData.get('cssContent') as string
    if (css) request.css_content = css
    try {
      const response = await pdfService.generatePdf(request)
      setResult(response.data.data)
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to generate PDF from HTML'))
    } finally { setLoading(false) }
  }

  // ==================== Result Components ====================

  const FileResult = ({ data }: { data: any }) => (
    <div className="flex items-center justify-between p-3 border rounded-lg">
      <div className="flex items-center gap-3">
        <FileCheck className="h-5 w-5 text-primary" />
        <div>
          <p className="font-medium text-sm">{data.file_name}</p>
          <p className="text-xs text-muted-foreground">
            {data.file_size_bytes && formatBytes(data.file_size_bytes)}
            {data.page_count && ` | ${data.page_count} pages`}
            {data.processing_time && ` | ${data.processing_time}`}
          </p>
        </div>
      </div>
      <Button size="sm" onClick={() => handleDownload(data.download_url, data.file_name)}>
        <Download className="h-4 w-4 mr-2" />
        Download
      </Button>
    </div>
  )

  const TextResult = ({ data }: { data: any }) => (
    <div className="space-y-4">
      <div className="flex gap-4 text-sm text-muted-foreground">
        <span>{data.page_count} page(s)</span>
        <span>{data.word_count} words</span>
        <span>{data.processing_time}</span>
      </div>
      {data.metadata && Object.keys(data.metadata).length > 0 && (
        <div className="p-3 border rounded-lg bg-muted/50">
          <p className="font-medium text-sm mb-2">Metadata</p>
          <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
            {Object.entries(data.metadata).map(([key, value]) => (
              <div key={key}><span className="font-medium">{key}:</span> {value as string}</div>
            ))}
          </div>
        </div>
      )}
      <div className="p-3 border rounded-lg">
        <p className="font-medium text-sm mb-2">Extracted Text</p>
        <pre className="text-xs whitespace-pre-wrap max-h-64 overflow-y-auto bg-muted/50 p-3 rounded">
          {data.extracted_text || '(No text found)'}
        </pre>
      </div>
    </div>
  )

  const ResultDisplay = () => {
    if (!result && !error) return null

    return (
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {error ? (
              <><XCircle className="h-5 w-5 text-destructive" /> Error</>
            ) : (
              <><CheckCircle2 className="h-5 w-5 text-green-600" /> Success</>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-destructive text-sm">{error}</p>
            </div>
          ) : result?.extracted_text !== undefined ? (
            <TextResult data={result} />
          ) : Array.isArray(result) ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Generated {result.length} file(s)</p>
              {result.map((file: any, index: number) => (
                <FileResult key={index} data={file} />
              ))}
            </div>
          ) : (
            <FileResult data={result} />
          )}
        </CardContent>
      </Card>
    )
  }

  const TryNowButton = ({ label = "Try Now" }: { label?: string }) => (
    <Button type="submit" disabled={loading} className="w-full sm:w-auto">
      {loading ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
      ) : (
        <><Upload className="mr-2 h-4 w-4" /> {label}</>
      )}
    </Button>
  )

  const FreeTrialBadge = ({ limit }: { limit: number }) => (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
      {limit} free/day
    </span>
  )

  // ==================== Render ====================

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
            <a href={ADMIN_URL} className="text-sm font-medium hover:text-primary transition-colors">
              Dashboard
            </a>
            {username && (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  {profileImage ? (
                    <img src={profileImage} alt={username} className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                      {username.charAt(0).toUpperCase()}
                    </span>
                  )}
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
            Upload your file and click <strong>Try Now</strong> — free daily trials on every tool, no credits needed.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); resetState() }} className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 bg-muted p-1 rounded-lg">
            {TOOLS.map((tool) => {
              const Icon = tool.icon
              return (
                <TabsTrigger key={tool.id} value={tool.id} className="flex items-center gap-1.5 text-xs px-3 py-2">
                  <Icon className="h-3.5 w-3.5" />
                  {tool.label}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {/* ==================== PDF to Image ==================== */}
          <TabsContent value="pdf-to-image">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>PDF to Image</CardTitle>
                    <CardDescription>Convert each page of a PDF into an image file (PNG, JPG)</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePdfToImage} className="space-y-4">
                  <div>
                    <Label htmlFor="pti-file">Select PDF File</Label>
                    <Input id="pti-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pti-format">Image Format</Label>
                      <select id="pti-format" name="format" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2">
                        <option value="png">PNG</option>
                        <option value="jpg">JPG</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="pti-pages">Pages</Label>
                      <Input id="pti-pages" name="pages" type="text" placeholder="all (e.g. 1-3, 5)" defaultValue="all" className="mt-2" />
                    </div>
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Image to PDF ==================== */}
          <TabsContent value="image-to-pdf">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Image to PDF</CardTitle>
                    <CardDescription>Convert one or more images into a PDF document (PNG, JPG, BMP, GIF, TIFF)</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleImageToPdf} className="space-y-4">
                  <div>
                    <Label>Select Image Files</Label>
                    <div className="mt-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 border border-input rounded-md cursor-pointer hover:bg-accent text-sm font-medium transition-colors">
                        <Plus className="h-4 w-4" />
                        Add Images
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const newFiles = Array.from(e.target.files || [])
                            setImageToPdfFiles(prev => [...prev, ...newFiles])
                            e.target.value = ''
                          }}
                        />
                      </label>
                    </div>
                    <div>
                      <Label htmlFor="itp-pageSize">Page Size</Label>
                      <select id="itp-pageSize" name="pageSize" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2">
                        <option value="fit">Fit to Image</option>
                        <option value="A4">A4</option>
                        <option value="Letter">Letter</option>
                        <option value="Legal">Legal</option>
                        <option value="A3">A3</option>
                        <option value="A5">A5</option>
                      </select>
                    </div>
                    {imageToPdfFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {imageToPdfFiles.map((file, index) => (
                          <span key={index} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full text-sm">
                            <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />
                            {file.name}
                            <button
                              type="button"
                              onClick={() => setImageToPdfFiles(prev => prev.filter((_, i) => i !== index))}
                              className="ml-1 hover:text-destructive transition-colors"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Merge ==================== */}
          <TabsContent value="merge">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Merge PDFs</CardTitle>
                    <CardDescription>Combine multiple PDF files into a single document</CardDescription>
                  </div>
                  <FreeTrialBadge limit={2} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleMerge} className="space-y-4">
                  <div>
                    <Label>Select PDF Files (2 or more)</Label>
                    <div className="mt-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 border border-input rounded-md cursor-pointer hover:bg-accent text-sm font-medium transition-colors">
                        <Plus className="h-4 w-4" />
                        Add PDF Files
                        <input
                          type="file"
                          accept=".pdf"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const newFiles = Array.from(e.target.files || [])
                            setMergeFiles(prev => [...prev, ...newFiles])
                            e.target.value = ''
                          }}
                        />
                      </label>
                    </div>
                    {mergeFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {mergeFiles.map((file, index) => (
                          <span key={index} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full text-sm">
                            <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                            {file.name}
                            <button
                              type="button"
                              onClick={() => setMergeFiles(prev => prev.filter((_, i) => i !== index))}
                              className="ml-1 hover:text-destructive transition-colors"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    {mergeFiles.length > 0 && mergeFiles.length < 2 && (
                      <p className="text-xs text-orange-600 mt-2">Add at least one more file</p>
                    )}
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Split ==================== */}
          <TabsContent value="split">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Split PDF</CardTitle>
                    <CardDescription>Divide a PDF into multiple documents</CardDescription>
                  </div>
                  <FreeTrialBadge limit={2} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSplit} className="space-y-4">
                  <div>
                    <Label htmlFor="split-file">Select PDF File</Label>
                    <Input id="split-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="splitMode">Split Mode</Label>
                    <select
                      id="splitMode"
                      name="splitMode"
                      defaultValue="each"
                      onChange={(e) => {
                        document.getElementById('split-pages-section')?.classList.toggle('hidden', e.target.value !== 'pages')
                        document.getElementById('split-chunks-section')?.classList.toggle('hidden', e.target.value !== 'chunks')
                      }}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2"
                    >
                      <option value="each">Each page as separate file</option>
                      <option value="pages">Extract specific pages</option>
                      <option value="chunks">Split into equal chunks</option>
                    </select>
                  </div>
                  <div id="split-pages-section" className="hidden">
                    <Label htmlFor="split-pages">Pages</Label>
                    <Input id="split-pages" name="pages" type="text" placeholder="1-3, 5, 8-10" className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">Use commas and ranges (e.g. 1-3, 5, 8-10)</p>
                  </div>
                  <div id="split-chunks-section" className="hidden">
                    <Label htmlFor="split-chunks">Number of chunks</Label>
                    <Input id="split-chunks" name="chunks" type="number" min="2" defaultValue="2" className="mt-2" />
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Compress ==================== */}
          <TabsContent value="compress">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Compress PDF</CardTitle>
                    <CardDescription>Reduce PDF file size while maintaining quality</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCompress} className="space-y-4">
                  <div>
                    <Label htmlFor="compress-file">Select PDF File</Label>
                    <Input id="compress-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="quality">Quality</Label>
                    <select id="quality" name="quality" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2">
                      <option value="LOW">Low (smallest file)</option>
                      <option value="MEDIUM" selected>Medium (balanced)</option>
                      <option value="HIGH">High (best quality)</option>
                    </select>
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Lock ==================== */}
          <TabsContent value="lock">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Lock PDF</CardTitle>
                    <CardDescription>Password-protect your PDF with encryption</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLock} className="space-y-4">
                  <div>
                    <Label htmlFor="lock-file">Select PDF File</Label>
                    <Input id="lock-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="lock-password">Password</Label>
                    <PasswordInput id="lock-password" name="password" required className="mt-2" />
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Unlock ==================== */}
          <TabsContent value="unlock">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Unlock PDF</CardTitle>
                    <CardDescription>Remove password protection from your PDF</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUnlock} className="space-y-4">
                  <div>
                    <Label htmlFor="unlock-file">Select PDF File</Label>
                    <Input id="unlock-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="unlock-password">Password</Label>
                    <PasswordInput id="unlock-password" name="password" required className="mt-2" />
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Add Watermark ==================== */}
          <TabsContent value="add-watermark">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Add Watermark</CardTitle>
                    <CardDescription>Add custom text watermark to your PDF</CardDescription>
                  </div>
                  <FreeTrialBadge limit={2} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddWatermark} className="space-y-4">
                  <div>
                    <Label htmlFor="awm-file">Select PDF File</Label>
                    <Input id="awm-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="awm-text">Watermark Text</Label>
                    <Input id="awm-text" name="text" type="text" placeholder="CONFIDENTIAL" required className="mt-2" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="awm-opacity">Opacity</Label>
                      <Input id="awm-opacity" name="opacity" type="number" min="0" max="1" step="0.1" defaultValue="0.3" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="awm-fontSize">Font Size</Label>
                      <Input id="awm-fontSize" name="fontSize" type="number" min="10" max="200" defaultValue="50" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="awm-rotation">Rotation</Label>
                      <Input id="awm-rotation" name="rotation" type="number" min="0" max="360" defaultValue="45" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="awm-color">Color</Label>
                      <Input id="awm-color" name="color" type="color" defaultValue="#808080" className="mt-2 h-10 p-1 cursor-pointer" />
                    </div>
                  </div>
                  <TryNowButton />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== Parse & Extract ==================== */}
          <TabsContent value="parse-extract">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Parse & Extract</CardTitle>
                    <CardDescription>Extract text and metadata from a PDF — choose mode and page range</CardDescription>
                  </div>
                  <FreeTrialBadge limit={2} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleParseExtract} className="space-y-4">
                  <div>
                    <Label htmlFor="pe-file">Select PDF File</Label>
                    <Input id="pe-file" name="file" type="file" accept=".pdf" required className="mt-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pe-mode">Extraction Mode</Label>
                      <select id="pe-mode" name="mode" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2">
                        <option value="text">Text (plain text only)</option>
                        <option value="structured">Structured (text + metadata per page)</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="pe-pages">Pages</Label>
                      <Input id="pe-pages" name="pages" type="text" defaultValue="all" placeholder="all, 1-3, 5, 1,3,5-8" className="mt-2" />
                    </div>
                  </div>
                  <TryNowButton label="Parse & Extract" />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== URL to PDF ==================== */}
          <TabsContent value="url-to-pdf">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>URL to PDF</CardTitle>
                    <CardDescription>Convert any web page URL into a PDF document</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUrlToPdf} className="space-y-4">
                  <div>
                    <Label htmlFor="utp-url">Web Page URL</Label>
                    <Input id="utp-url" name="url" type="url" placeholder="https://example.com" required className="mt-2" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="utp-vpw">Viewport Width</Label>
                      <Input id="utp-vpw" name="viewPortWidth" type="number" defaultValue="1080" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="utp-vph">Viewport Height</Label>
                      <Input id="utp-vph" name="viewPortHeight" type="number" defaultValue="720" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="utp-wait">Wait (ms)</Label>
                      <Input id="utp-wait" name="waitTill" type="number" defaultValue="0" min="0" max="30000" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="utp-filename">Filename</Label>
                      <Input id="utp-filename" name="outputFilename" type="text" placeholder="my-document" className="mt-2" />
                    </div>
                  </div>
                  <TryNowButton label="Convert to PDF" />
                </form>
                <ResultDisplay />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== HTML to PDF ==================== */}
          <TabsContent value="html-to-pdf">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>HTML to PDF</CardTitle>
                    <CardDescription>Convert HTML content with optional CSS into a PDF document</CardDescription>
                  </div>
                  <FreeTrialBadge limit={3} />
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleHtmlToPdf} className="space-y-4">
                  <div>
                    <Label htmlFor="htp-html">HTML Content</Label>
                    <textarea
                      id="htp-html"
                      name="htmlContent"
                      rows={6}
                      required
                      placeholder="<html><body><h1>Hello World</h1></body></html>"
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background mt-2 font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="htp-css">CSS Content (optional)</Label>
                    <textarea
                      id="htp-css"
                      name="cssContent"
                      rows={4}
                      placeholder="body { font-family: Arial; } h1 { color: #333; }"
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background mt-2 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="htp-vpw">Viewport Width</Label>
                      <Input id="htp-vpw" name="viewPortWidth" type="number" defaultValue="1080" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="htp-vph">Viewport Height</Label>
                      <Input id="htp-vph" name="viewPortHeight" type="number" defaultValue="720" className="mt-2" />
                    </div>
                    <div>
                      <Label htmlFor="htp-filename">Filename</Label>
                      <Input id="htp-filename" name="outputFilename" type="text" placeholder="my-document" className="mt-2" />
                    </div>
                  </div>
                  <TryNowButton label="Convert to PDF" />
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
