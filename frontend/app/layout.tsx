import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { ClerkProvider } from "@clerk/nextjs";


const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PDF API Hub - Professional PDF Processing APIs",
  description: "Comprehensive PDF and Image Processing API Platform with 18+ APIs for generation, conversion, extraction, and manipulation.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
    <html lang="en">
      <body className={cn(inter.className, "min-h-screen bg-background antialiased")}>
        {children}
      </body>
    </html>
    </ClerkProvider>
  )
}
