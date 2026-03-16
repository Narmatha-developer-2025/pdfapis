import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthRedirect } from "@/components/auth-redirect"
import {
  FileText,
  Scissors,
  Minimize2,
  Lock,
  Unlock,
  Sparkles,
  Zap,
  Shield,
  Clock,
  Code,
  FileSearch,
  Merge,
  Image,
  FileUp,
} from "lucide-react"

export default function Home() {
  const features = [
    {
      icon: Code,
      title: "Generate PDF",
      description: "Convert any URL or HTML content into a pixel-perfect PDF document."
    },
    {
      icon: FileSearch,
      title: "Parse & Extract",
      description: "Extract text and metadata from PDFs in plain text or structured mode."
    },
    {
      icon: Merge,
      title: "Merge PDFs",
      description: "Combine multiple PDF files into a single document with ease."
    },
    {
      icon: Scissors,
      title: "Split PDFs",
      description: "Split PDFs by page ranges, intervals, or into equal chunks."
    },
    {
      icon: Minimize2,
      title: "Compress PDFs",
      description: "Reduce PDF file size while maintaining document quality."
    },
    {
      icon: Lock,
      title: "Lock PDF",
      description: "Protect your PDFs with password encryption."
    },
    {
      icon: Unlock,
      title: "Unlock PDF",
      description: "Remove password protection from encrypted PDFs."
    },
    {
      icon: Sparkles,
      title: "Add Watermark",
      description: "Add custom text watermarks with adjustable opacity, size, and rotation."
    },
    {
      icon: Image,
      title: "PDF to Image",
      description: "Convert PDF pages to high-quality PNG or JPG images."
    },
    {
      icon: FileUp,
      title: "Image to PDF",
      description: "Convert multiple images into a single PDF document."
    },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      <AuthRedirect />
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PDF API Hub</span>
          </div>
          <nav className="flex items-center gap-6">
            <Link href="/docs" className="text-sm font-medium hover:text-primary transition-colors">
              Documentation
            </Link>
            <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
              Login
            </Link>
            <Link href="/signup">
              <Button variant="outline">Sign Up</Button>
            </Link>
            <Link href="/tools">
              <Button>Try Tools</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Professional PDF Processing{" "}
            <span className="text-primary">Made Simple</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
            Comprehensive PDF Processing API Platform. Automate your document workflows
            with 10 powerful APIs for generation, conversion, extraction, and manipulation.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/tools">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link href="/docs">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                View Documentation
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 border-t pt-8">
            <div>
              <div className="text-3xl font-bold text-primary">99.9%</div>
              <div className="text-sm text-muted-foreground">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">&lt;1s</div>
              <div className="text-sm text-muted-foreground">Response Time</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">10</div>
              <div className="text-sm text-muted-foreground">APIs</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-24 bg-muted/50">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Powerful Features
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to process PDFs at scale
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-xl">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Why Choose PDF API Hub?
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure & Reliable</h3>
              <p className="text-muted-foreground">
                Enterprise-grade security with API key authentication and encrypted connections.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
              <p className="text-muted-foreground">
                Optimized processing engine delivers sub-second response times for all operations.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Always Available</h3>
              <p className="text-muted-foreground">
                99.9% uptime guarantee with distributed infrastructure and automatic failover.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Start processing PDFs in minutes with our easy-to-use APIs
          </p>
          <Link href="/tools">
            <Button size="lg" variant="secondary">
              Try It Now - It&apos;s Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2025 PDF API Hub. Built with Spring Boot & Next.js.</p>
        </div>
      </footer>
    </div>
  )
}
