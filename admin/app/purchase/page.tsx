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
} from "lucide-react"

const plans = [
  {
    id: "starter",
    name: "Starter",
    credits: 200,
    price: 9,
    icon: Zap,
    color: "text-blue-600",
    borderColor: "border-blue-200 hover:border-blue-400",
    bgColor: "bg-blue-50",
    buttonClass: "bg-blue-600 hover:bg-blue-700",
    features: [
      "200 API credits",
      "All PDF services",
      "Standard support",
      "No expiration",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    credits: 1500,
    price: 20,
    icon: Crown,
    color: "text-purple-600",
    borderColor: "border-purple-300 hover:border-purple-500",
    bgColor: "bg-purple-50",
    buttonClass: "bg-purple-600 hover:bg-purple-700",
    popular: true,
    features: [
      "1,500 API credits",
      "All PDF services",
      "Priority support",
      "No expiration",
      "Best value",
    ],
  },
  {
    id: "promax",
    name: "Pro Max",
    credits: 5000,
    price: 90,
    icon: Rocket,
    color: "text-orange-600",
    borderColor: "border-orange-200 hover:border-orange-400",
    bgColor: "bg-orange-50",
    buttonClass: "bg-orange-600 hover:bg-orange-700",
    features: [
      "5,000 API credits",
      "All PDF services",
      "Premium support",
      "No expiration",
      "Bulk discount",
    ],
  },
]

export default function PurchasePage() {
  const router = useRouter()
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ plan: string; credits: number; balance: number } | null>(null)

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
      setSuccess({
        plan: data.plan,
        credits: data.credits_added,
        balance: data.new_balance,
      })
    } catch (error) {
      console.error("Failed to purchase credits:", error)
      alert("Failed to purchase credits. Please try again.")
    } finally {
      setPurchasing(null)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PDF API Hub</span>

          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/keys" className="text-sm font-medium hover:text-primary transition-colors">
              API Keys
            </Link>
            <Link href="/credits" className="text-sm font-medium hover:text-primary transition-colors">
              Credits
            </Link>
            <Link href="/purchase" className="text-sm font-medium text-primary">
              Purchase
            </Link>
            <a href={FRONTEND_URL + '/docs'} className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
              Docs <ExternalLink className="h-3 w-3" />
            </a>
            <a href={FRONTEND_URL + '/tools'} className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
              Try Now <ExternalLink className="h-3 w-3" />
            </a>
            {username && (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  {profileImage ? (
                    <img src={profileImage} alt={username || ''} className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                      {username?.charAt(0).toUpperCase()}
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

      <main className="container py-8">
        {success ? (
          <div className="max-w-md mx-auto text-center py-12">
            <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Purchase Successful!</h2>
            <p className="text-muted-foreground mb-4">
              You&apos;ve added <span className="font-semibold text-foreground">{success.credits.toLocaleString()}</span> credits
              with the <span className="font-semibold text-foreground">{success.plan}</span> plan.
            </p>
            <p className="text-lg mb-6">
              New balance: <span className="font-bold text-primary">{success.balance.toLocaleString()} credits</span>
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setSuccess(null)} variant="outline">
                Buy More
              </Button>
              <Button onClick={() => router.push("/credits")}>
                <CreditCard className="h-4 w-4 mr-2" />
                View Credits
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="text-center mb-10">
              <h1 className="text-3xl font-bold tracking-tight">Purchase Credits</h1>
              <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
                Choose a plan that fits your needs. Credits never expire and work with all PDF services.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
              {plans.map((plan) => {
                const Icon = plan.icon
                return (
                  <Card
                    key={plan.id}
                    className={`relative transition-all duration-200 ${plan.borderColor} ${
                      plan.popular ? "border-2 shadow-lg scale-[1.02]" : ""
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="bg-purple-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                          Most Popular
                        </span>
                      </div>
                    )}
                    <CardHeader className="text-center pb-2">
                      <div className={`h-12 w-12 rounded-lg ${plan.bgColor} flex items-center justify-center mx-auto mb-3`}>
                        <Icon className={`h-6 w-6 ${plan.color}`} />
                      </div>
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <CardDescription>
                        {plan.credits.toLocaleString()} credits
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <div className="mb-6">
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
  )
}
