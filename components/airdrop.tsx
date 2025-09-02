"use client"

import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { Connection, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Droplets, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "./ui/alert"
const endpoint = process.env.NEXT_PUBLIC_SOLANA_DEV_CONN;
export function AirDrop() {
  const connection = new Connection(endpoint||"");
  const wallet = useWallet()

  const [amount, setAmount] = useState("1")
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  })
 
   async function handleAirdrop (){
    if (loading) return;
    if (!wallet.publicKey) {
      setStatus({ type: "error", message: "Please connect your wallet first" })
      return
    }
    let airdropAmount = Number(amount) ;
    if(isNaN(airdropAmount) || airdropAmount<=0 || airdropAmount>5){
      setStatus({
         type:"error",
         message:"Enter Valid SQL Amount"
      });
      return;
    }
    setLoading(true);
    setStatus({type: null , message:""});

 try {
    const signature = await connection.requestAirdrop(
      wallet.publicKey,
      airdropAmount * LAMPORTS_PER_SOL
    );
    console.log("Started ");
    // Confirm transaction
    const {lastValidBlockHeight,blockhash}=await connection.getLatestBlockhash();
    console.log(lastValidBlockHeight);
    console.log(blockhash);
    await connection.confirmTransaction({
      lastValidBlockHeight,
      blockhash,
      signature
    }, "confirmed");
    console.log("Ended here");
    const balance = await connection.getBalance(wallet.publicKey);
    setStatus({
      type: "success",
      message: `Airdropped ${airdropAmount} SOL! Balance: ${(balance / LAMPORTS_PER_SOL).toFixed(2)+airdropAmount} SOL`,
    });
  } catch (err) {
    console.error("Airdrop failed:", err);
    setStatus({
      type: "error",
      message: "Airdrop failed. Possibly rate-limited or invalid request.",
    });
  } finally {
    setLoading(false);
  }

  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Request SOL Airdrop</h1>
        <p className="text-muted-foreground">Get free SOL on Devnet for testing</p>
      </div>

      <Card className="card-gradient border-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Droplets className="w-5 h-5 text-primary" />
            <span>Devnet Airdrop</span>
          </CardTitle>
          <CardDescription>Request up to 5 SOL per transaction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (SOL)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount (max 5 SOL)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0.1"
              max="5"
              step="0.1"
              className="bg-input border-border"
            />
          </div>

          {status.type && (
            <Alert
              className={
                status.type === "success"
                  ? "border-green-500/50 bg-green-500/10"
                  : "border-red-500/50 bg-red-500/10"
              }
            >
              {status.type === "success" ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-500" />
              )}
              <AlertDescription
                className={status.type === "success" ? "text-green-400" : "text-red-400"}
              >
                {status.message}
              </AlertDescription>
            </Alert>
          )}

          <Button
            onClick={() => !loading && handleAirdrop()}
            disabled={loading || !wallet.connected}
            className="w-full primary-gradient hover:opacity-90 transition-opacity"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Requesting Airdrop...
              </>
            ) : (
              <>
                <Droplets className="w-4 h-4 mr-2" />
                Request Airdrop
              </>
            )}
          </Button>

          {!wallet.connected && (
            <p className="text-sm text-muted-foreground text-center">
              Connect your wallet to request an airdrop
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
