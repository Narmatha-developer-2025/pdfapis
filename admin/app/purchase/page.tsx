"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { creditService, FRONTEND_URL } from "@/lib/api"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import {
  FileText,
  CreditCard,
  Check,
  Zap,
  Crown,
  Rocket,
  LogOut,
  ExternalLink,
  Loader2,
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

const plans = [
  {
    id: "starter", name: "Starter", credits: 200, price: 9, icon: Zap,
    color: "text-blue-600", borderColor: "border-blue-200 hover:border-blue-400",
    bgColor: "bg-blue-50", buttonClass: "bg-blue-600 hover:bg-blue-700",
    features: ["200 API credits", "All PDF services", "Standard support", "No expiration"],
  },
  {
    id: "pro", name: "Pro", credits: 1500, price: 20, icon: Crown,
    color: "text-purple-600", borderColor: "border-purple-300 hover:border-purple-500",
    bgColor: "bg-purple-50", buttonClass: "bg-purple-600 hover:bg-purple-700", popular: true,
    features: ["1,500 API credits", "All PDF services", "Priority support", "No expiration", "Best value"],
  },
  {
    id: "promax", name: "Pro Max", credits: 5000, price: 90, icon: Rocket,
    color: "text-orange-600", borderColor: "border-orange-200 hover:border-orange-400",
    bgColor: "bg-orange-50", buttonClass: "bg-orange-600 hover:bg-orange-700",
    features: ["5,000 API credits", "All PDF services", "Premium support", "No expiration", "Bulk discount"],
  },
]

export default function PurchasePage() {
  const router = useRouter()
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ plan: string; credits: number; balance: number } | null>(null)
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
  }, [])

  const handleLogout = () => {
    clearAuth()
    window.location.href = `${FRONTEND_URL}/login?logout=true`
  }

  const handlePurchase = async (planId: string) => {
    setPurchasing(planId)
    try {
      const response = await creditService.purchase(planId)
      const data = response.data.data
      setSuccess({ plan: data.plan, credits: data.credits_added, balance: data.new_balance })
    } catch (error) {
      console.error("Failed to purchase credits:", error)
      alert("Failed to purchase credits. Please try again.")
    } finally {
      setPurchasing(null)
    }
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
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 transition-colors group">
          <CreditCard className="h-4 w-4 flex-shrink-0 group-hover:text-green-600" />
          Credits
        </Link>

        <Link href="/purchase" onClick={closeSidebar}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-green-50 text-green-700">
          <CreditCard className="h-4 w-4 flex-shrink-0 text-green-600" />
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
        <main className="flex-1 container py-8 px-4 md:px-8">

          {/* Success state */}
          {success ? (
            <div className="max-w-md mx-auto text-center py-12">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Purchase Successful!</h2>
              <p className="text-muted-foreground mb-4">
                You&apos;ve added{" "}
                <span className="font-semibold text-foreground">{success.credits.toLocaleString()}</span>{" "}
                credits with the{" "}
                <span className="font-semibold text-foreground">{success.plan}</span> plan.
              </p>
              <p className="text-lg mb-6">
                New balance:{" "}
                <span className="font-bold text-primary">{success.balance.toLocaleString()} credits</span>
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Button onClick={() => setSuccess(null)} variant="outline">Buy More</Button>
                <Button onClick={() => router.push("/credits")}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  View Credits
                </Button>
              </div>
            </div>

          ) : (
            <>
              {/* Page header */}
              <div className="text-center mb-8 md:mb-10">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">
                  Purchase Credits
                </h1>
                <p className="text-muted-foreground mt-2 max-w-lg mx-auto text-sm md:text-base">
                  Choose a plan that fits your needs. Credits never expire and work with all PDF services.
                </p>
              </div>

              {/* Plans grid — stacks to 1 col on mobile, 3 on md+ */}
              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-w-4xl mx-auto">
                {plans.map((plan) => {
                  const Icon = plan.icon
                  return (
                    <Card
                      key={plan.id}
                      className={[
                        "relative transition-all duration-200",
                        plan.borderColor,
                        plan.popular ? "border-2 shadow-lg sm:scale-[1.02]" : "",
                      ].join(" ")}
                    >
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <span className="bg-purple-600 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                            Most Popular
                          </span>
                        </div>
                      )}

                      <CardHeader className="text-center pb-2">
                        <div className={`h-12 w-12 rounded-lg ${plan.bgColor} flex items-center justify-center mx-auto mb-3`}>
                          <Icon className={`h-6 w-6 ${plan.color}`} />
                        </div>
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <CardDescription>{plan.credits.toLocaleString()} credits</CardDescription>
                      </CardHeader>

                      <CardContent className="text-center">
                        <div className="mb-2">
                          <span className="text-4xl font-bold">${plan.price}</span>
                          <span className="text-muted-foreground ml-1">one-time</span>
                        </div>
                        <div className="text-xs text-muted-foreground mb-6">
                          ${(plan.price / plan.credits * 100).toFixed(1)} cents per credit
                        </div>
                        <ul className="space-y-2 mb-6 text-left">
                          {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <Check className={`h-4 w-4 flex-shrink-0 ${plan.color}`} />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <Button
                          className={`w-full text-white ${plan.buttonClass}`}
                          onClick={() => handlePurchase(plan.id)}
                          disabled={purchasing !== null}
                        >
                          {purchasing === plan.id ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-4 w-4 mr-2" />
                              Buy {plan.name}
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              <p className="text-center text-xs text-muted-foreground mt-8">
                Stripe payment gateway coming soon. Credits are currently added directly for testing.
              </p>
            </>
          )}
        </main>
      </div>
    </div>
  )
}