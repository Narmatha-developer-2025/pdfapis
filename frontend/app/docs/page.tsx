"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useClerk } from "@clerk/nextjs"
import { authService, ADMIN_URL } from "@/lib/api"
import { isAuthenticated, getUser, getRefreshToken, clearAuth } from "@/lib/auth"
import { FileText, Copy, Check, ChevronDown, ChevronRight, LogOut } from "lucide-react"

const BASE_URL = "http://localhost:8080/api"

const API_SERVICES = [
  {
    id: "url-to-pdf",
    title: "URL to PDF",
    description: "Convert a web page URL into a PDF document using headless Chromium.",
    method: "POST",
    path: "/api/pdf/generate",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 3,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Web page URL to convert" },
      { name: "wait_till", type: "integer", required: "No", default: "0", desc: "Wait time in ms before PDF capture" },
      { name: "full_page", type: "boolean", required: "No", default: "true", desc: "Capture full scrollable page height" },
      { name: "view_port_width", type: "integer", required: "No", default: "1080", desc: "Browser viewport width in pixels" },
      { name: "view_port_height", type: "integer", required: "No", default: "720", desc: "Browser viewport height in pixels" },
      { name: "output_format", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
      { name: "output_filename", type: "string", required: "No", default: "—", desc: "Custom filename (without .pdf extension)" },
    ],
    request: `{
  "url": "https://example.com",
  "view_port_width": 1920,
  "view_port_height": 1080,
  "wait_till": 2000,
  "output_format": "url"
}`,
    response: `{
  "success": true,
  "message": "PDF generated successfully",
  "data": {
    "file_name": "generated_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/generated_1710312000000.pdf",
    "file_size_bytes": 45200,
    "processing_time": "1200ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "html-to-pdf",
    title: "HTML to PDF",
    description: "Convert raw HTML markup (with optional CSS) into a PDF document using headless Chromium.",
    method: "POST",
    path: "/api/pdf/generate",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 3,
    params: [
      { name: "html_content", type: "string", required: "Yes", default: "—", desc: "Raw HTML markup to convert" },
      { name: "css_content", type: "string", required: "No", default: "—", desc: "CSS styles injected into html_content" },
      { name: "full_page", type: "boolean", required: "No", default: "true", desc: "Capture full scrollable page height" },
      { name: "view_port_width", type: "integer", required: "No", default: "1080", desc: "Browser viewport width in pixels" },
      { name: "view_port_height", type: "integer", required: "No", default: "720", desc: "Browser viewport height in pixels" },
      { name: "output_format", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
      { name: "output_filename", type: "string", required: "No", default: "—", desc: "Custom filename (without .pdf extension)" },
    ],
    request: `{
  "html_content": "<h1>Invoice #1234</h1><p>Total: $99.99</p>",
  "css_content": "h1 { color: navy; } p { font-size: 18px; }",
  "output_format": "url"
}`,
    response: `{
  "success": true,
  "message": "PDF generated successfully",
  "data": {
    "file_name": "generated_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/generated_1710312000000.pdf",
    "file_size_bytes": 32100,
    "processing_time": "800ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "parse-extract",
    title: "Parse & Extract",
    description: "Extract text content and metadata from a PDF. Supports plain text or structured mode with page filtering.",
    method: "POST",
    path: "/api/pdf/parse-extract",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 4,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Publicly reachable PDF URL" },
      { name: "mode", type: "string", required: "No", default: "text", desc: '"text" (plain text) or "structured" (text + metadata)' },
      { name: "pages", type: "string", required: "No", default: "all", desc: 'Page filter: "all", "1-3", "5", "1,3,5-8"' },
    ],
    request: `{
  "url": "https://example.com/report.pdf",
  "mode": "structured",
  "pages": "1-3"
}`,
    response: `{
  "success": true,
  "message": "PDF parsed successfully",
  "data": {
    "extracted_text": "--- Page 1 ---\\nAnnual Report 2025...",
    "page_count": 3,
    "word_count": 2500,
    "metadata": {
      "source": "https://example.com/report.pdf",
      "total_pages": "25",
      "pages_extracted": "3",
      "title": "Annual Report 2025",
      "author": "Jane Smith"
    },
    "processing_time": "300ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDF files into a single document.",
    method: "POST",
    path: "/api/pdf/merge",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 3,
    params: [
      { name: "urls", type: "string[]", required: "Yes", default: "—", desc: "Two or more publicly reachable PDF URLs" },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
    ],
    request: `{
  "urls": [
    "https://example.com/part1.pdf",
    "https://example.com/part2.pdf"
  ],
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "PDFs merged successfully",
  "data": {
    "file_name": "merged_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/merged_1710312000000.pdf",
    "file_size_bytes": 567800,
    "page_count": 15,
    "processing_time": "95ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "split-pdf",
    title: "Split PDF",
    description: "Split a PDF into multiple documents by page ranges, individual pages, or equal chunks.",
    method: "POST",
    path: "/api/pdf/split",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 3,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Source PDF URL" },
      { name: "pages", type: "string", required: "Conditional", default: "—", desc: 'Specific pages or ranges: "1-3,5"' },
      { name: "mode", type: "string", required: "Conditional", default: "—", desc: '"each" splits every page into a separate file' },
      { name: "chunks", type: "integer", required: "Conditional", default: "—", desc: "Split into N equal chunks" },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download links, "file" returns binary PDF' },
    ],
    request: `{
  "url": "https://example.com/document.pdf",
  "mode": "each",
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "PDF split successfully",
  "data": [
    {
      "file_name": "split_1_1710312000000.pdf",
      "download_url": "${BASE_URL}/files/download/split_1_1710312000000.pdf",
      "file_size_bytes": 120000,
      "page_count": 1,
      "processing_time": "45ms"
    },
    {
      "file_name": "split_2_1710312000000.pdf",
      "download_url": "${BASE_URL}/files/download/split_2_1710312000000.pdf",
      "file_size_bytes": 98000,
      "page_count": 1,
      "processing_time": "60ms"
    }
  ],
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "compress-pdf",
    title: "Compress PDF",
    description: "Reduce file size by re-encoding embedded images. Text and vector content preserved.",
    method: "POST",
    path: "/api/pdf/compress",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 2,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Source PDF URL" },
      { name: "compression", type: "string", required: "No", default: "medium", desc: '"low" (30% JPEG, 50% scale), "medium" (50%, 75%), "high" (75%, 100%)' },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
    ],
    request: `{
  "url": "https://example.com/large_document.pdf",
  "compression": "medium",
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "PDF compressed successfully",
  "data": {
    "file_name": "compressed_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/compressed_1710312000000.pdf",
    "file_size_bytes": 156000,
    "page_count": 10,
    "processing_time": "200ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "lock-pdf",
    title: "Lock PDF",
    description: "Password-protect a PDF with AES-128 encryption. Printing, copying, and modification disabled.",
    method: "POST",
    path: "/api/pdf/lock",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 2,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Source PDF URL" },
      { name: "password", type: "string", required: "Yes", default: "—", desc: "Password for encryption" },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
    ],
    request: `{
  "url": "https://example.com/document.pdf",
  "password": "MySecurePass123",
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "PDF locked successfully",
  "data": {
    "file_name": "encrypted_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/encrypted_1710312000000.pdf",
    "file_size_bytes": 234500,
    "page_count": 8,
    "processing_time": "120ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "unlock-pdf",
    title: "Unlock PDF",
    description: "Remove password protection from an encrypted PDF.",
    method: "POST",
    path: "/api/pdf/unlock",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 2,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "URL of the encrypted PDF" },
      { name: "password", type: "string", required: "Yes", default: "—", desc: "Password to decrypt the PDF" },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
    ],
    request: `{
  "url": "${BASE_URL}/files/download/encrypted_xxxx.pdf",
  "password": "MySecurePass123",
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "PDF unlocked successfully",
  "data": {
    "file_name": "decrypted_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/decrypted_1710312000000.pdf",
    "file_size_bytes": 220000,
    "page_count": 8,
    "processing_time": "90ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "add-watermark",
    title: "Add Watermark",
    description: "Add a text watermark to every page with configurable opacity, font size, rotation, and color.",
    method: "POST",
    path: "/api/pdf/add-watermark",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 3,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Source PDF URL" },
      { name: "text", type: "string", required: "Yes", default: "—", desc: 'Watermark text (e.g. "CONFIDENTIAL")' },
      { name: "opacity", type: "float", required: "No", default: "0.3", desc: "Transparency: 0.0 (invisible) to 1.0 (solid)" },
      { name: "font_size", type: "integer", required: "No", default: "50", desc: "Font size in points" },
      { name: "rotation", type: "float", required: "No", default: "45", desc: "Rotation angle in degrees" },
      { name: "color", type: "string", required: "No", default: "#808080", desc: 'Hex color code (e.g. "#FF0000" for red)' },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
    ],
    request: `{
  "url": "https://example.com/document.pdf",
  "text": "CONFIDENTIAL",
  "opacity": 0.3,
  "font_size": 50,
  "rotation": 45,
  "color": "#FF0000",
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "Watermark added successfully",
  "data": {
    "file_name": "watermarked_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/watermarked_1710312000000.pdf",
    "file_size_bytes": 245000,
    "page_count": 5,
    "processing_time": "110ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "pdf-to-image",
    title: "PDF to Image",
    description: "Convert each page (or selected pages) of a PDF into PNG or JPG images.",
    method: "POST",
    path: "/api/pdf/pdf-to-image",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 2,
    params: [
      { name: "url", type: "string", required: "Yes", default: "—", desc: "Source PDF URL" },
      { name: "format", type: "string", required: "No", default: "png", desc: 'Image format: "png", "jpg", "jpeg"' },
      { name: "pages", type: "string", required: "No", default: "all", desc: 'Page selection: "all", "1-3", "5", "1,3,5-8"' },
    ],
    request: `{
  "url": "https://example.com/document.pdf",
  "format": "png",
  "pages": "1-3"
}`,
    response: `{
  "success": true,
  "message": "PDF converted to images successfully",
  "data": [
    {
      "file_name": "page_1_1710312000000.png",
      "download_url": "${BASE_URL}/files/download/page_1_1710312000000.png",
      "file_size_bytes": 125400,
      "page_count": 1,
      "processing_time": "230ms"
    },
    {
      "file_name": "page_2_1710312000000.png",
      "download_url": "${BASE_URL}/files/download/page_2_1710312000000.png",
      "file_size_bytes": 98000,
      "page_count": 1,
      "processing_time": "450ms"
    }
  ],
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
  {
    id: "image-to-pdf",
    title: "Image to PDF",
    description: "Convert one or more images into a single PDF. Supports page size control.",
    method: "POST",
    path: "/api/pdf/image-to-pdf",
    contentType: "application/json",
    auth: "X-API-Key or Bearer JWT",
    credits: 2,
    params: [
      { name: "urls", type: "string[]", required: "Yes", default: "—", desc: "One or more publicly reachable image URLs" },
      { name: "page_size", type: "string", required: "No", default: "fit", desc: '"fit" (match image), "A4", "Letter", "Legal", "A3", "A5"' },
      { name: "output", type: "string", required: "No", default: "url", desc: '"url" returns download link, "file" returns binary PDF' },
    ],
    request: `{
  "urls": [
    "https://example.com/image1.png",
    "https://example.com/image2.jpg"
  ],
  "page_size": "A4",
  "output": "url"
}`,
    response: `{
  "success": true,
  "message": "Images converted to PDF successfully",
  "data": {
    "file_name": "images_to_pdf_1710312000000.pdf",
    "download_url": "${BASE_URL}/files/download/images_to_pdf_1710312000000.pdf",
    "file_size_bytes": 345600,
    "page_count": 2,
    "processing_time": "180ms"
  },
  "timestamp": "2026-03-13T10:00:00"
}`,
  },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={handleCopy} className="absolute top-3 right-3 p-1.5 rounded-md bg-zinc-700 hover:bg-zinc-600 transition-colors">
      {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5 text-zinc-400" />}
    </button>
  )
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <div>
      <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{label}</span>
      <div className="relative mt-1.5">
        <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-sm text-zinc-300 overflow-x-auto font-mono leading-relaxed">
          <code>{code}</code>
        </pre>
        <CopyButton text={code} />
      </div>
    </div>
  )
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-emerald-50 text-emerald-700 border-emerald-200",
    POST: "bg-blue-50 text-blue-700 border-blue-200",
    PUT: "bg-amber-50 text-amber-700 border-amber-200",
    DELETE: "bg-red-50 text-red-700 border-red-200",
  }
  return (
    <span className={`px-2.5 py-1 text-xs font-bold font-mono rounded border ${colors[method] || colors.POST}`}>
      {method}
    </span>
  )
}

function RequiredBadge({ required }: { required: string }) {
  if (required === "Yes") return <span className="text-[10px] font-medium bg-red-50 text-red-600 px-1.5 py-0.5 rounded">required</span>
  if (required === "Conditional") return <span className="text-[10px] font-medium bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded">conditional</span>
  return <span className="text-[10px] font-medium bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded">optional</span>
}

function ApiEndpoint({ service }: { service: typeof API_SERVICES[0] }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div id={service.id} className="border border-zinc-200 rounded-xl overflow-hidden bg-white">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 p-4 hover:bg-zinc-50 transition-colors text-left"
      >
        {expanded ? <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" /> : <ChevronRight className="h-4 w-4 text-zinc-400 shrink-0" />}
        <MethodBadge method={service.method} />
        <code className="text-sm text-zinc-700 font-mono">{service.path}</code>
        <span className="text-sm text-zinc-400 ml-auto hidden sm:inline">{service.title}</span>
        <span className="text-[10px] font-medium bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full shrink-0">
          {service.credits} credits
        </span>
      </button>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t border-zinc-200 p-5 space-y-6">
          <p className="text-sm text-zinc-500">{service.description}</p>

          {/* Auth & Content-Type */}
          <div className="flex gap-4 text-xs">
            <div>
              <span className="text-zinc-400">Content-Type: </span>
              <code className="text-zinc-700">{service.contentType}</code>
            </div>
            <div>
              <span className="text-zinc-400">Auth: </span>
              <code className="text-zinc-700">{service.auth}</code>
            </div>
          </div>

          {/* Parameters */}
          <div>
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Parameters</span>
            <div className="mt-2 border border-zinc-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 text-xs uppercase">
                    <th className="text-left p-2.5 font-medium">Name</th>
                    <th className="text-left p-2.5 font-medium">Type</th>
                    <th className="text-left p-2.5 font-medium">Required</th>
                    <th className="text-left p-2.5 font-medium hidden sm:table-cell">Default</th>
                    <th className="text-left p-2.5 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {service.params.map((param, i) => (
                    <tr key={i} className="border-t border-zinc-100 hover:bg-zinc-50">
                      <td className="p-2.5"><code className="text-blue-600 text-xs">{param.name}</code></td>
                      <td className="p-2.5"><code className="text-zinc-500 text-xs">{param.type}</code></td>
                      <td className="p-2.5"><RequiredBadge required={param.required} /></td>
                      <td className="p-2.5 hidden sm:table-cell"><code className="text-zinc-400 text-xs">{param.default}</code></td>
                      <td className="p-2.5 text-xs text-zinc-600">{param.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Request / Response */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CodeBlock code={service.request} label="Request" />
            <CodeBlock code={service.response} label="Response" />
          </div>
        </div>
      )}
    </div>
  )
}

export default function DocsPage() {
  const router = useRouter()
  const { signOut } = useClerk()
  const [expandAll, setExpandAll] = useState(false)
  const [activeId, setActiveId] = useState<string>("")
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)

  useEffect(() => {
    const user = getUser()
    if (user) {
      setUsername(user.username)
      setProfileImage(user.profileImage || null)
    }
  }, [])

  const handleLogout = async () => {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try { await authService.logout(refreshToken) } catch {}
    }
    clearAuth()
    try { await signOut() } catch {}
    router.push("/login")
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible) setActiveId(visible.target.id)
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    )
    API_SERVICES.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-white text-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">PDF API Hub</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/tools" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">
              Try Now
            </Link>
            <Link href="/keys">
              <Button variant="outline">API Keys</Button>
            </Link>
            {username && (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-2 text-sm text-zinc-500">
                  {profileImage ? (
                    <img src={profileImage} alt={username} className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <span className="h-7 w-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
                      {username.charAt(0).toUpperCase()}
                    </span>
                  )}
                  {username}
                </span>
                <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <div className="container flex gap-8 py-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-56 shrink-0">
          <nav className="sticky top-24 space-y-1">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">Endpoints</p>
            {API_SERVICES.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`block text-sm py-1.5 px-2 rounded transition-colors ${
                  activeId === s.id
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                }`}
              >
                {s.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">API Documentation</h1>
            <p className="text-zinc-500 mt-2">Complete reference for all PDF processing endpoints</p>
          </div>

          {/* Quick Start */}
          <div className="border border-zinc-200 rounded-xl bg-zinc-50 p-6 mb-8 space-y-4">
            <h2 className="text-lg font-semibold">Quick Start</h2>
            <div className="space-y-3 text-sm text-zinc-600">
              <p><span className="text-zinc-900 font-medium">1.</span> Create an API key from the <Link href="/keys" className="text-blue-600 hover:underline">API Keys</Link> page</p>
              <p><span className="text-zinc-900 font-medium">2.</span> Add <code className="bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-700 text-xs">X-API-Key: your-key</code> header to all requests</p>
              <p><span className="text-zinc-900 font-medium">3.</span> Send JSON body with <code className="bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-700 text-xs">Content-Type: application/json</code></p>
            </div>
            <CodeBlock
              label="Example"
              code={`curl -X POST ${BASE_URL}/pdf/merge \\
  -H "X-API-Key: pk_live_abc123..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "urls": ["https://example.com/a.pdf", "https://example.com/b.pdf"],
    "output": "url"
  }'`}
            />
          </div>

          {/* Base URL & Auth */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="border border-zinc-200 rounded-xl bg-zinc-50 p-4">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Base URL</span>
              <code className="block mt-2 text-sm text-zinc-700 font-mono">{BASE_URL}</code>
            </div>
            <div className="border border-zinc-200 rounded-xl bg-zinc-50 p-4">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Authentication</span>
              <div className="mt-2 space-y-1 text-sm">
                <p><code className="text-zinc-700 font-mono text-xs">X-API-Key: pk_live_...</code> <span className="text-zinc-500">— API key (costs credits)</span></p>
                <p><code className="text-zinc-700 font-mono text-xs">Authorization: Bearer &lt;jwt&gt;</code> <span className="text-zinc-500">— JWT (free trial)</span></p>
              </div>
            </div>
          </div>

          {/* Expand All */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{API_SERVICES.length} Endpoints</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-zinc-500 hover:text-zinc-900"
              onClick={() => setExpandAll(!expandAll)}
            >
              {expandAll ? "Collapse All" : "Expand All"}
            </Button>
          </div>

          {/* Endpoints */}
          <div className="space-y-3">
            {API_SERVICES.map((service) => (
              <ApiEndpoint key={service.id} service={service} />
            ))}
          </div>

          {/* Error Handling */}
          <div className="border border-zinc-200 rounded-xl bg-zinc-50 p-6 mt-8 space-y-4">
            <h2 className="text-lg font-semibold">Error Responses</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <code className="text-red-600 font-mono text-xs">400</code>
                <span className="text-zinc-600">Invalid file, missing parameters</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-red-600 font-mono text-xs">401</code>
                <span className="text-zinc-600">Missing or invalid auth token</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-red-600 font-mono text-xs">413</code>
                <span className="text-zinc-600">File exceeds 50MB limit</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-red-600 font-mono text-xs">429</code>
                <span className="text-zinc-600">Free trial daily limit reached</span>
              </div>
            </div>
            <CodeBlock
              label="Error Response Format"
              code={`{
  "success": false,
  "message": "Error description here",
  "data": null,
  "timestamp": "2026-03-13T10:00:00"
}`}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
