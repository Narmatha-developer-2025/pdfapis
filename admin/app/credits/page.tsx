"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { creditService, FRONTEND_URL } from "@/lib/api"
import { isAuthenticated, getUser, clearAuth } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import {
  FileText,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  LogOut,
  ExternalLink,
  Plus,
} from "lucide-react"

interface CreditBalance {
  balance: number
  totalPurchased: number
  totalUsed: number
}

interface CreditTransaction {
  id: number
  amount: number
  transactionType: string
  serviceName: string
  description: string
  createdAt: string
}

export default function CreditsPage() {
  const [balance, setBalance] = useState<CreditBalance | null>(null)
  const [transactions, setTransactions] = useState<CreditTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [username, setUsername] = useState<string | null>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)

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
    loadCredits()
  }, [])

  const loadCredits = async () => {
    try {
      const [balanceRes, txRes] = await Promise.allSettled([
        creditService.getBalance(),
        creditService.getTransactions(),
      ])
      if (balanceRes.status === 'fulfilled') {
        setBalance(balanceRes.value.data.data)
      }
      if (txRes.status === 'fulfilled') {
        setTransactions(txRes.value.data.data || [])
      }
    } catch (error) {
      console.error('Failed to load credits:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    clearAuth()
    window.location.href = `${FRONTEND_URL}/login?logout=true`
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
            <Link href="/credits" className="text-sm font-medium text-primary">
              Credits
            </Link>
            <Link href="/purchase" className="text-sm font-medium hover:text-primary transition-colors">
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Credits & Usage</h1>
            <p className="text-muted-foreground mt-2">
              Monitor your credit balance and transaction history
            </p>
          </div>
          <Link href="/purchase">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Buy Credits
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading credits...</p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-3 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {(balance?.balance || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Credits available</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Purchased</CardTitle>
                  <ArrowUpRight className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {(balance?.totalPurchased || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Credits purchased</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Used</CardTitle>
                  <ArrowDownRight className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-600">
                    {(balance?.totalUsed || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Credits consumed</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>Recent credit transactions</CardDescription>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <CreditCard className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No transactions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {tx.transactionType === 'CREDIT' ? (
                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-orange-600" />
                          )}
                          <div>
                            <p className="text-sm font-medium">{tx.serviceName || tx.description}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</p>
                          </div>
                        </div>
                        <span className={`font-semibold ${tx.transactionType === 'CREDIT' ? 'text-green-600' : 'text-orange-600'}`}>
                          {tx.transactionType === 'CREDIT' ? '+' : '-'}{Math.abs(tx.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
