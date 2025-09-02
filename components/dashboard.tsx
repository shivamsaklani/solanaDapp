"use client"

import { useWallet } from "@solana/wallet-adapter-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import  Link from "next/link"
import { Droplets, Send, Coins, Wallet, ArrowRight } from "lucide-react"

export function Dashboard() {
  const wallet = useWallet()

  const features = [
    {
      title: "Request Airdrop",
      description: "Get free SOL tokens on devnet for testing",
      icon: Droplets,
      path: "/airdrop",
      color: "text-blue-400",
    },
    {
      title: "Send Transactions",
      description: "Send and receive SOL tokens securely",
      icon: Send,
      path: "/transaction",
      color: "text-green-400",
    },
    {
      title: "Create Token",
      description: "Create your own SPL tokens with metadata",
      icon: Coins,
      path: "/createToken",
      color: "text-yellow-400",
    },
  ]

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-balance">Welcome to Solana DApp</h1>
        <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
          Your gateway to the Solana blockchain. Create tokens, send transactions, and explore the power of
          decentralized applications.
        </p>
      </div>

      {!wallet.connected ? (
        <Card className="card-gradient border-border">
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
            <Wallet className="w-16 h-16 text-muted-foreground" />
            <h3 className="text-xl font-semibold">Connect Your Wallet</h3>
            <p className="text-muted-foreground text-center max-w-md">
              Connect your Solana wallet to start using the DApp features. We support all major Solana wallets.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <Card
                key={feature.path}
                className="card-gradient border-border hover:border-primary/50 transition-colors group"
              >
                <CardHeader className="space-y-4">
                  <div className={`w-12 h-12 rounded-xl bg-card flex items-center justify-center ${feature.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription className="text-muted-foreground">{feature.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href={feature.path}>
                    <Button className="w-full group-hover:bg-primary/90 transition-colors">
                      Get Started
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
     
      <Card className="card-gradient border-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="w-6 h-6 primary-gradient rounded-md"></div>
            <span>About This DApp</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            This decentralized application is built on the Solana blockchain, offering fast and low-cost transactions.
            It's designed for developers and users who want to explore Solana's capabilities in a user-friendly
            interface.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-primary">~400ms</div>
              <div className="text-sm text-muted-foreground">Block Time</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-primary">$0.00025</div>
              <div className="text-sm text-muted-foreground">Avg. Fee</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-primary">65,000+</div>
              <div className="text-sm text-muted-foreground">TPS Capacity</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
