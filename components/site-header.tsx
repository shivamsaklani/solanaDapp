"use client"

import Link from "next/link"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"

export function SiteHeader() {
  return (
    <header className="border-b border-border/60">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-semibold">
          DAPP
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
            Dashboard
          </Link>
          <Link href="/airdrop" className="text-muted-foreground hover:text-foreground transition-colors">
            Airdrop
          </Link>
          <Link href="/transaction" className="text-muted-foreground hover:text-foreground transition-colors">
            Transaction
          </Link>
          <Link href="/createToken" className="text-muted-foreground hover:text-foreground transition-colors">
            Create Token
          </Link>
        </nav>
        <div className="flex items-center">
          <WalletMultiButton />
        </div>
      </div>
    </header>
  )
}
