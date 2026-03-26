"use client"
import axios from 'axios'
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import { apiKeyService } from "@/lib/api"
import { useClerk } from "@clerk/nextjs"
import {
  FileText, Key, CreditCard, LogOut, ExternalLink,
  Menu, X, Wrench, ChevronDown, ChevronRight, FilePlus, Search,
  Combine, Scissors, Archive, Lock, Unlock, Stamp, Image, FileImage,
  Copy, Check, Download, Loader2, AlertCircle, ExternalLink as LinkIcon,
} from "lucide-react"

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000"
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"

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

// 4 Modes 
type Mode = "html-url" | "url-url" | "html-file" | "url-file"

const MODES: { id: Mode; label: string; source: string; output: string; desc: string }[] = [
  { id: "html-url",  label: "HTML → URL",  source: "HTML",    output: "URL Link", desc: "Convert HTML/CSS to PDF, get a hosted link" },
  { id: "url-url",   label: "URL → URL",   source: "Website", output: "URL Link", desc: "Capture a webpage as PDF, get a hosted link" },
  { id: "html-file", label: "HTML → File", source: "HTML",    output: "File",     desc: "Convert HTML/CSS to PDF, download the file" },
  { id: "url-file",  label: "URL → File",  source: "Website", output: "File",     desc: "Capture a webpage as PDF, download the file" },
]

export default function GeneratePDFPage() {
  const router = useRouter()
  const { signOut } = useClerk()

  // Sidebar
  const [username, setUsername]           = useState<string | null>(null)
  const [profileImage, setProfileImage]   = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen]     = useState(false)
  const [toolsOpen, setToolsOpen]         = useState(true)

  // API Keys
  const [apiKeys, setApiKeys]                   = useState<{ id: string; name: string; api_key: string }[]>([])
  const [selectedKey, setSelectedKey]           = useState("")
  const [selectedKeyValue, setSelectedKeyValue] = useState("")
  const [keyCopied, setKeyCopied]               = useState(false)

  // Mode
  const [mode, setMode] = useState<Mode>("html-url")
  const isHtmlSource = mode === "html-url" || mode === "html-file"
  const isFileOutput = mode === "html-file" || mode === "url-file"

  // Form
  const [htmlContent, setHtmlContent]       = useState('<html><body><h1>Invoice #1001</h1><p>Amount: $500.00</p><p>Date: 2026-03-13</p></body></html>')
  const [cssContent, setCssContent]         = useState('body { font-family: Georgia, serif; padding: 40px; } h1 { color: #111; border-bottom: 2px solid #333; }')
  const [websiteUrl, setWebsiteUrl]         = useState("https://example.com")
  const [viewportWidth, setViewportWidth]   = useState(1080)
  const [viewportHeight, setViewportHeight] = useState(720)
  const [waitTill, setWaitTill]             = useState(0)
  const [outputFilename, setOutputFilename] = useState("output")

  // Result
  const [loading, setLoading]     = useState(false)
  const [result, setResult]       = useState<any>(null)
  const [error, setError]         = useState<string | null>(null)
  const [curlCopied, setCurlCopied] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) { router.push("/login"); return }
    const user = getUser()
    if (user) { setUsername(user.username); setProfileImage(user.profileImage || null) }
    loadApiKeys()
  }, [])

  const loadApiKeys = async () => {
    try {
      const res = await apiKeyService.getAll()
      const keys = res.data.data || []
      setApiKeys(keys)
      if (keys.length > 0) { setSelectedKey(keys[0].id); setSelectedKeyValue(keys[0].api_key) }
    } catch {}
  }

  const handleKeySelect = (id: string) => {
    setSelectedKey(id)
    setSelectedKeyValue(apiKeys.find((k) => k.id === id)?.api_key || "")
  }

  const copyKey = () => {
    navigator.clipboard.writeText(selectedKeyValue)
    setKeyCopied(true); setTimeout(() => setKeyCopied(false), 2000)
  }

  const buildPayload = () => {
    if (mode === "html-url")  return { html_content: htmlContent, css_content: cssContent, output_format: "url",  output_filename: outputFilename }
    if (mode === "url-url")   return { url: websiteUrl, view_port_width: viewportWidth, view_port_height: viewportHeight, wait_till: waitTill, output_format: "url" }
    if (mode === "html-file") return { html_content: htmlContent, css_content: cssContent, output_format: "file", output_filename: outputFilename }
    return { url: websiteUrl, view_port_width: viewportWidth, view_port_height: viewportHeight, output_format: "file" }
  }

  const getCurlCommand = () =>
    `curl -X POST ${BASE_URL}/pdf/generate \\
  -H "CLIENT-API-KEY: ${selectedKeyValue || "<your-api-key>"}" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(buildPayload(), null, 2)}'`

  const copyCurl = () => {
    navigator.clipboard.writeText(getCurlCommand())
    setCurlCopied(true); setTimeout(() => setCurlCopied(false), 2000)
  }

  const handleGenerate = async () => {
  if (!selectedKeyValue) { setError("Please select an API key first."); return }
  setLoading(true); setResult(null); setError(null)

  try {
    if (isFileOutput) {
      // File download mode — responseType: "blob"
      const response = await axios.post(`${BASE_URL}/pdf/generate`, buildPayload(), {
        headers: {
          "Content-Type": "application/json",
          "CLIENT-API-KEY": selectedKeyValue,
        },
        responseType: "blob", // tells axios to treat response as binary file
      })

      const url = URL.createObjectURL(response.data)
      const a   = document.createElement("a")
      a.href = url
      a.download = `${outputFilename || "output"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setResult({ downloaded: true, filename: `${outputFilename || "output"}.pdf` })

    } else {
      // URL mode — normal JSON response
      const response = await axios.post(`${BASE_URL}/pdf/generate`, buildPayload(), {
        headers: {
          "Content-Type": "application/json",
          "CLIENT-API-KEY": selectedKeyValue,
        },
      })

      setResult(response.data.data || response.data)
    }

  } catch (err: any) {
    // axios puts error response inside err.response
    const message = err.response?.data?.message || err.message || "Something went wrong"
    setError(message)
  } finally {
    setLoading(false)
  }
}

  const handleLogout = async () => {
    try { clearAuth(); await signOut({ redirectUrl: "/login?logout=true" }) }
    catch { window.location.href = "/login?logout=true" }
  }

  //  Sidebar
  const SidebarContent = () => (
    <>
      <div className="px-6 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
          <div style={{ width:34, height:34, borderRadius:8, background:"linear-gradient(135deg,#22c55e,#16a34a)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>📄</div>
          <span style={{ fontWeight:800, fontSize:"20px", letterSpacing:"-0.5px" }}>
            <span style={{ color:"#111827" }}>pdf</span><span style={{ color:"#22c55e" }}>apihub</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {[
          { href:"/keys",     label:"API Keys",  icon:Key },
          { href:"/credits",  label:"Credits",   icon:CreditCard },
          { href:"/purchase", label:"Purchase",  icon:CreditCard },
        ].map(({ href, label, icon:Icon }) => (
          <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
            <Icon className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />{label}
          </Link>
        ))}
        <a href={`${FRONTEND_URL}/docs`} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <FileText className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />Docs
          <ExternalLink className="h-3 w-3 ml-auto opacity-50" />
        </a>

        <div>
          <button onClick={() => setToolsOpen(!toolsOpen)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
            <Wrench className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
            <span className="flex-1 text-left">Tools</span>
            {toolsOpen ? <ChevronDown className="h-3.5 w-3.5 opacity-50" /> : <ChevronRight className="h-3.5 w-3.5 opacity-50" />}
          </button>
          {toolsOpen && (
            <div className="mt-1 ml-3 pl-4 border-l-2 border-gray-100 space-y-0.5">
              {toolsMenu.map(({ label, href, icon:Icon }) => (
                <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors group
                    ${href === "/tools/generate-pdf" ? "bg-green-50 text-green-700" : "text-gray-500 hover:bg-green-50 hover:text-green-700"}`}>
                  <Icon className={`h-3.5 w-3.5 flex-shrink-0 ${href === "/tools/generate-pdf" ? "text-green-600" : "group-hover:text-green-600"}`} />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div className="px-3 py-4 border-t border-gray-100 space-y-2">
        {username && (
          <div className="flex items-center gap-2 px-3 py-2">
            {profileImage
              ? <img src={profileImage} alt={username} className="h-8 w-8 rounded-full object-cover border-2 border-green-500 flex-shrink-0" />
              : <span className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                  style={{ background:"linear-gradient(135deg,#22c55e,#16a34a)" }}>
                  {username?.charAt(0).toUpperCase()}
                </span>
            }
            <span className="text-sm font-medium text-gray-700 truncate">{username}</span>
          </div>
        )}
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors">
          <LogOut className="h-4 w-4 flex-shrink-0" />Logout
        </button>
      </div>
    </>
  )

  // Render 
  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 flex flex-col bg-white border-r border-gray-200 transform transition-transform duration-300 md:hidden ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1 rounded-md text-gray-400 hover:text-gray-600">
          <X className="h-5 w-5" />
        </button>
        <SidebarContent />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">

        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2">
            <div style={{ width:30, height:30, borderRadius:7, background:"linear-gradient(135deg,#22c55e,#16a34a)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>📄</div>
            <span style={{ fontWeight:800, fontSize:"18px", letterSpacing:"-0.5px" }}>
              <span style={{ color:"#111827" }}>pdf</span><span style={{ color:"#22c55e" }}>apihub</span>
            </span>
          </Link>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 px-4 md:px-8 py-8 max-w-7xl w-full mx-auto">

          {/* Page Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Generate PDF</h1>
            <p className="text-muted-foreground mt-1">Convert HTML or a URL into a PDF — choose your source and output format.</p>
          </div>

          {/* ── 4 Mode Selector ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => { setMode(m.id); setResult(null); setError(null) }}
                className={`text-left p-4 rounded-xl border-2 transition-all
                  ${mode === m.id
                    ? "border-green-500 bg-green-50 shadow-sm"
                    : "border-gray-200 bg-white hover:border-green-300 hover:bg-green-50/40"}`}>
                <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                    ${m.source === "HTML" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                    {m.source}
                  </span>
                  <span className="text-gray-300 text-xs">→</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                    ${m.output === "URL Link" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                    {m.output}
                  </span>
                </div>
                <p className="text-xs font-semibold text-gray-700">{m.label}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-tight">{m.desc}</p>
                {mode === m.id && (
                  <div className="mt-2 flex items-center gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    <span className="text-xs font-medium text-green-600">Active</span>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* API Key Selector */}
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Key className="h-4 w-4 text-green-600" />Select Your API Key
              </CardTitle>
              <p className="text-xs text-muted-foreground">Choose which API key to use for your requests</p>
            </CardHeader>
            <CardContent>
              {apiKeys.length === 0 ? (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0" />
                  <p className="text-sm text-amber-700">No API keys found. <Link href="/keys" className="underline font-medium">Create one first →</Link></p>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <select value={selectedKey} onChange={(e) => handleKeySelect(e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 min-w-[180px]">
                    {apiKeys.map((k) => (
                      <option key={k.id} value={k.id}>{k.name || `Key ${k.id.slice(0,8)}`}</option>
                    ))}
                  </select>
                  <div className="flex flex-1 items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                    <code className="text-xs text-gray-600 flex-1 truncate font-mono">{selectedKeyValue || "—"}</code>
                    <button onClick={copyKey} className="text-gray-400 hover:text-green-600 transition-colors flex-shrink-0">
                      {keyCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/*  Form | cURL | Result */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* FORM */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  Configuration
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                    ${isHtmlSource ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                    {isHtmlSource ? "HTML Source" : "URL Source"}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">

                {/* HTML inputs */}
                {isHtmlSource ? (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">HTML Content</label>
                      <textarea rows={5} value={htmlContent} onChange={(e) => setHtmlContent(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">CSS Content</label>
                      <textarea rows={3} value={cssContent} onChange={(e) => setCssContent(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Website URL</label>
                      <input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Width</label>
                        <input type="number" value={viewportWidth} onChange={(e) => setViewportWidth(Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Height</label>
                        <input type="number" value={viewportHeight} onChange={(e) => setViewportHeight(Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                    </div>
                    {/* wait_till only for url-url */}
                    {mode === "url-url" && (
                      <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                          Wait Till <span className="text-gray-400 font-normal normal-case">(ms before capture)</span>
                        </label>
                        <input type="number" value={waitTill} onChange={(e) => setWaitTill(Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                    )}
                  </>
                )}

                {/* Output filename */}
                {(isFileOutput || isHtmlSource) && (
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Output Filename</label>
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-green-500">
                      <input value={outputFilename} onChange={(e) => setOutputFilename(e.target.value)}
                        placeholder="output"
                        className="flex-1 px-3 py-2 text-sm focus:outline-none bg-white" />
                      <span className="px-3 py-2 bg-gray-50 text-xs text-gray-400 border-l border-gray-200">.pdf</span>
                    </div>
                  </div>
                )}

                {/* Output type badge */}
                <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium border
                  ${isFileOutput ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                  {isFileOutput
                    ? <><Download className="h-3.5 w-3.5" />Output: Downloadable .pdf file</>
                    : <><LinkIcon className="h-3.5 w-3.5" />Output: Hosted PDF URL link</>
                  }
                </div>

                <Button onClick={handleGenerate} disabled={loading || !selectedKeyValue}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold">
                  {loading
                    ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating...</>
                    : <><FilePlus className="h-4 w-4 mr-2" />Generate PDF</>
                  }
                </Button>
              </CardContent>
            </Card>

            {/* cURL */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <span className="text-xs font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">&lt;/&gt;</span>
                    cURL Command
                  </CardTitle>
                  <button onClick={copyCurl}
                    className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-green-600 transition-colors border border-gray-200 rounded px-2 py-1">
                    {curlCopied ? <><Check className="h-3 w-3" />Copied</> : <><Copy className="h-3 w-3" />Copy</>}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">Live preview — updates as you type</p>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-900 text-green-400 rounded-lg p-4 text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed min-h-[260px]">
                  {getCurlCommand()}
                </pre>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs text-gray-400">Mode:</span>
                  <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {MODES.find((m) => m.id === mode)?.label}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Result */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Result</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {isFileOutput ? "PDF will download automatically on success" : "Your hosted PDF URL will appear here"}
                </p>
              </CardHeader>
              <CardContent>
                {/* Idle */}
                {!loading && !result && !error && (
                  <div className="flex flex-col items-center justify-center min-h-[220px] text-center text-gray-400">
                    <FilePlus className="h-10 w-10 mb-3 opacity-20" />
                    <p className="text-sm">Click <span className="font-semibold text-green-600">Generate PDF</span></p>
                    <p className="text-xs text-gray-300 mt-1">to see the result here</p>
                  </div>
                )}

                {/* Loading */}
                {loading && (
                  <div className="flex flex-col items-center justify-center min-h-[220px] text-gray-400">
                    <Loader2 className="h-8 w-8 mb-3 animate-spin text-green-500" />
                    <p className="text-sm">Generating your PDF...</p>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
                    <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-red-700">Generation Failed</p>
                      <p className="text-xs text-red-600 mt-0.5">{error}</p>
                    </div>
                  </div>
                )}

                {/* Success — File */}
                {result?.downloaded && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200">
                      <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-green-700">PDF Downloaded!</p>
                        <p className="text-xs text-green-600">{result.filename}</p>
                      </div>
                    </div>
                    <button onClick={handleGenerate}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                      <Download className="h-3.5 w-3.5" />Download Again
                    </button>
                  </div>
                )}

                {/* Success — URL */}
                {result && !result.downloaded && !loading && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200">
                      <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <p className="text-sm font-medium text-green-700">PDF Generated Successfully!</p>
                    </div>

                    {result.url && (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">PDF URL</label>
                        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                          <code className="text-xs text-gray-600 flex-1 truncate font-mono">{result.url}</code>
                          <button onClick={() => navigator.clipboard.writeText(result.url)}
                            className="text-gray-400 hover:text-green-600 transition-colors flex-shrink-0">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <a href={result.url} target="_blank" rel="noopener noreferrer"
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                            <LinkIcon className="h-3.5 w-3.5" />Open
                          </a>
                          <a href={result.url} download
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-green-600 text-xs font-medium text-white hover:bg-green-700 transition-colors">
                            <Download className="h-3.5 w-3.5" />Download
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">Raw Response</label>
                      <pre className="bg-gray-900 text-green-400 rounded-lg p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap max-h-40">
                        {JSON.stringify(result, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

          </div>
        </main>
      </div>
    </div>
  )
}