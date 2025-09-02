"use client"

import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { LAMPORTS_PER_SOL } from "@solana/web3.js"
import { useEffect, useState } from "react"
import { Card, CardContent } from "./ui/card"
import { Wallet, TrendingUp } from "lucide-react"

export function BalanceDisplay() {
  const { connection } = useConnection()
  const wallet = useWallet()
  const [balance, setBalance] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function getBalance() {
      if (!wallet.publicKey) {
        setBalance(null)
        return
      }

      setLoading(true)
      try {
        const bal = await connection.getBalance(wallet.publicKey)
        setBalance(bal / LAMPORTS_PER_SOL)
      } catch (error) {
        console.error("Error fetching balance:", error)
        setBalance(null)
      } finally {
        setLoading(false)
      }
    }

    getBalance()
  }, [wallet.publicKey,balance, connection])

  if (!wallet.connected) {
    return (
      <Card className="card-gradient border-border">
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center space-y-2">
            <Wallet className="w-12 h-12 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground">Connect your wallet to view balance</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-gradient border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 primary-gradient rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current SOL Balance</p>
              <p className="text-2xl font-bold text-foreground">
                {loading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : balance !== null ? (
                  `${balance.toFixed(4)} SOL`
                ) : (
                  "Unable to fetch"
                )}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Network</p>
            <p className="text-sm font-medium text-accent">Devnet</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
