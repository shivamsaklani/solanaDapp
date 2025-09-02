import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Providers } from "@/components/providers"
import { Suspense } from "react"
import { Header } from "@/components/header"
import { BalanceDisplay } from "@/components/balance-display"

export const metadata: Metadata = {
  title: "Solana Dapp",
  description: "Solana Dapp",
  generator: "Solana Dapp",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        
        <Providers>
        
            <Suspense fallback={<div>Loading...</div>}>
          
        
      
        <div className="min-h-screen gradient-bg">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <BalanceDisplay/>
          <div className="card-gradient rounded-xl p-8 border border-border">
           {children}
          </div>
        </div>
      </main>
    </div>
        
            </Suspense>
      </Providers>
        <Analytics />
      </body>
    </html>
  )
}
