import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"

export default function DocsPage() {
  const endpoints = [
    {
      method: "POST",
      path: "/api/pdf/merge",
      description: "Merge multiple PDF files into one",
      params: [
        { name: "files", type: "File[]", required: true, description: "2 or more PDF files to merge" }
      ],
      example: `curl -X POST http://localhost:8080/api/pdf/merge \\
  -F "files=@document1.pdf" \\
  -F "files=@document2.pdf"`
    },
    {
      method: "POST",
      path: "/api/pdf/split",
      description: "Split a PDF into multiple documents",
      params: [
        { name: "file", type: "File", required: true, description: "PDF file to split" },
        { name: "pagesPerSplit", type: "number", required: false, description: "Number of pages per split (default: 1)" }
      ],
      example: `curl -X POST http://localhost:8080/api/pdf/split \\
  -F "file=@document.pdf" \\
  -F "pagesPerSplit=2"`
    },
    {
      method: "POST",
      path: "/api/pdf/compress",
      description: "Compress a PDF file to reduce size",
      params: [
        { name: "file", type: "File", required: true, description: "PDF file to compress" },
        { name: "quality", type: "string", required: false, description: "Quality level: LOW, MEDIUM, HIGH (default: MEDIUM)" }
      ],
      example: `curl -X POST http://localhost:8080/api/pdf/compress \\
  -F "file=@document.pdf" \\
  -F "quality=MEDIUM"`
    },
    {
      method: "POST",
      path: "/api/pdf/watermark",
      description: "Add a text watermark to a PDF",
      params: [
        { name: "file", type: "File", required: true, description: "PDF file" },
        { name: "text", type: "string", required: true, description: "Watermark text" },
        { name: "opacity", type: "number", required: false, description: "Opacity (0-1, default: 0.3)" },
        { name: "fontSize", type: "number", required: false, description: "Font size (default: 50)" },
        { name: "rotation", type: "number", required: false, description: "Rotation angle (default: 45)" }
      ],
      example: `curl -X POST http://localhost:8080/api/pdf/watermark \\
  -F "file=@document.pdf" \\
  -F "text=CONFIDENTIAL" \\
  -F "opacity=0.3" \\
  -F "fontSize=50" \\
  -F "rotation=45"`
    },
    {
      method: "POST",
      path: "/api/pdf/encrypt",
      description: "Encrypt a PDF with password protection",
      params: [
        { name: "file", type: "File", required: true, description: "PDF file to encrypt" },
        { name: "password", type: "string", required: true, description: "Password for encryption" },
        { name: "allowPrinting", type: "boolean", required: false, description: "Allow printing (default: false)" },
        { name: "allowCopying", type: "boolean", required: false, description: "Allow copying (default: false)" }
      ],
      example: `curl -X POST http://localhost:8080/api/pdf/encrypt \\
  -F "file=@document.pdf" \\
  -F "password=mySecretPassword" \\
  -F "allowPrinting=false"`
    },
    {
      method: "POST",
      path: "/api/pdf/decrypt",
      description: "Decrypt a password-protected PDF",
      params: [
        { name: "file", type: "File", required: true, description: "Encrypted PDF file" },
        { name: "password", type: "string", required: true, description: "Password to decrypt" }
      ],
      example: `curl -X POST http://localhost:8080/api/pdf/decrypt \\
  -F "file=@encrypted.pdf" \\
  -F "password=mySecretPassword"`
    }
  ]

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
            <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
              Login
            </Link>
            <Link href="/signup">
              <Button variant="outline">Sign Up</Button>
            </Link>
            <Link href="/keys">
              <Button>API Keys</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">API Documentation</h1>
          <p className="text-muted-foreground mt-2">
            Complete reference for PDF processing APIs
          </p>
        </div>

        {/* Quick Start */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Start</CardTitle>
            <CardDescription>Get started with the PDF API in minutes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">1. Create an API Key</h4>
              <p className="text-sm text-muted-foreground">
                Navigate to the <Link href="/keys" className="text-primary hover:underline">API Keys</Link> page
                and create a new key. Copy and save it securely.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">2. Make Your First Request</h4>
              <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                <code>{`curl -X POST http://localhost:8080/api/pdf/merge \\
  -H "X-API-Key: your-api-key" \\
  -F "files=@doc1.pdf" \\
  -F "files=@doc2.pdf"`}</code>
              </pre>
            </div>
            <div>
              <h4 className="font-semibold mb-2">3. Download the Result</h4>
              <p className="text-sm text-muted-foreground">
                The API returns a download URL in the response. Use this URL to download your processed PDF.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Base URL */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Base URL</CardTitle>
          </CardHeader>
          <CardContent>
            <code className="bg-muted px-3 py-2 rounded">http://localhost:8080/api</code>
          </CardContent>
        </Card>

        {/* API Endpoints */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Endpoints</h2>

          {endpoints.map((endpoint, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-primary text-primary-foreground text-xs font-mono rounded">
                    {endpoint.method}
                  </span>
                  <code className="text-sm">{endpoint.path}</code>
                </div>
                <CardDescription className="mt-2">{endpoint.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Parameters */}
                <div>
                  <h4 className="font-semibold mb-2">Parameters</h4>
                  <div className="space-y-2">
                    {endpoint.params.map((param, paramIndex) => (
                      <div key={paramIndex} className="border-l-2 border-primary/20 pl-4">
                        <div className="flex items-center gap-2">
                          <code className="text-sm font-mono">{param.name}</code>
                          <span className="text-xs bg-muted px-2 py-0.5 rounded">{param.type}</span>
                          {param.required && (
                            <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded">
                              required
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{param.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Example */}
                <div>
                  <h4 className="font-semibold mb-2">Example Request</h4>
                  <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                    <code>{endpoint.example}</code>
                  </pre>
                </div>

                {/* Response */}
                <div>
                  <h4 className="font-semibold mb-2">Example Response</h4>
                  <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                    <code>{`{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "fileName": "merged_1234567890.pdf",
    "downloadUrl": "/api/files/download/merged_1234567890.pdf",
    "fileSizeBytes": 102400,
    "pageCount": 10,
    "processingTime": "125ms"
  },
  "timestamp": "2024-03-04T12:00:00"
}`}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Error Handling */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Error Handling</CardTitle>
            <CardDescription>Understanding API error responses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">
              All API errors return a consistent JSON structure with an HTTP error status code:
            </p>
            <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
              <code>{`{
  "success": false,
  "message": "Error description here",
  "timestamp": "2024-03-04T12:00:00"
}`}</code>
            </pre>
            <div className="space-y-2">
              <div>
                <code className="text-sm">400 Bad Request</code>
                <span className="text-sm text-muted-foreground ml-2">- Invalid parameters or file format</span>
              </div>
              <div>
                <code className="text-sm">413 Payload Too Large</code>
                <span className="text-sm text-muted-foreground ml-2">- File size exceeds 50MB limit</span>
              </div>
              <div>
                <code className="text-sm">500 Internal Server Error</code>
                <span className="text-sm text-muted-foreground ml-2">- Server-side processing error</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
