"use client"

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import Link  from "next/link"
import { Button } from "./ui/button"
import { Wallet, Coins, Send, Droplets, BarChart3 } from "lucide-react"
import { usePathname } from "next/navigation"

export function Header() {
  const location = usePathname();

  const navItems = [
    { path: "/", label: "Dashboard", icon: BarChart3 },
    { path: "/airdrop", label: "Airdrop", icon: Droplets },
    { path: "/transaction", label: "Transactions", icon: Send },
    { path: "/createToken", label: "Create Token", icon: Coins },
  ]

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 primary-gradient rounded-lg flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-foreground">Solana DApp</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location=== item.path
                return (
                  <Link key={item.path} href={item.path}>
                    <Button variant={isActive ? "default" : "ghost"} size="sm" className="flex items-center space-x-2">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <WalletMultiButton className="!bg-primary hover:!bg-primary/90 !text-primary-foreground !rounded-lg !px-4 !py-2 !text-sm !font-medium !transition-colors" />
          </div>
        </div>
      </div>
    </header>
  )
}
