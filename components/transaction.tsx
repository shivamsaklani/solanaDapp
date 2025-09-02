"use client"

import { useRef, useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Alert, AlertDescription } from "./ui/alert"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction } from "@solana/web3.js"
import { Send, Wallet, Loader2, CheckCircle, AlertCircle, Copy, QrCode } from "lucide-react"

export function Sendtransaction() {
  const receiverRef = useRef<HTMLInputElement>(null)
  const amountRef = useRef<HTMLInputElement>(null)
  const wallet = useWallet()
  const { connection } = useConnection()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  })

 async function sendSOL() {
  if (!wallet.publicKey) {
    setStatus({ type: "error", message: "Please connect your wallet first" });
    return;
  }

  const to = receiverRef.current?.value;
  const amount = amountRef.current?.value;

  if (!to || !amount) {
    setStatus({ type: "error", message: "Please fill in all fields" });
    return;
  }

  const solAmount = Number.parseFloat(amount);
  if (isNaN(solAmount) || solAmount <= 0) {
    setStatus({ type: "error", message: "Please enter a valid amount" });
    return;
  }

  let recipientPublicKey: PublicKey;
  try {
    recipientPublicKey = new PublicKey(to);
  } catch (error) {
    setStatus({ type: "error", message: "Invalid recipient address" });
    return;
  }

  setLoading(true);
  setStatus({ type: null, message: "" });

  try {
    // Step 1: Create a transaction and add the transfer instruction
    const transaction = new Transaction();
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: wallet.publicKey,
        toPubkey: recipientPublicKey,
        lamports: solAmount * LAMPORTS_PER_SOL,
      }),
    );

    // Step 2: Send the transaction
    const signature = await wallet.sendTransaction(transaction, connection);

   await connection.onSignature(signature,async (result)=>{
      if(result.err){
          setStatus({
        type: "error",
        message: "Transaction failed during confirmation. Please try again.",
      });
      }
    },"confirmed");
    setStatus({
        type: "success",
        message: `Successfully sent ${solAmount} SOL! Transaction: ${signature.slice(0, 8)}...`,
      });
    if (receiverRef.current) receiverRef.current.value = "";
    if (amountRef.current) amountRef.current.value = "";

  } catch (error) {
    console.error("Transaction failed:", error);

    setStatus({
      type: "error",
      message: "Transaction failed. Please check your balance and try again.",
    });
  } finally {
    setLoading(false); // Ensure loading state is always cleared
  }
}



  const copyAddress = () => {
    if (wallet.publicKey) {
      navigator.clipboard.writeText(wallet.publicKey.toBase58())
      setStatus({ type: "success", message: "Address copied to clipboard!" })
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-balance">Send & Receive SOL</h1>
        <p className="text-muted-foreground">Transfer Solana tokens securely on the blockchain</p>
      </div>

      <Tabs defaultValue="send" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="send" className="flex items-center space-x-2">
            <Send className="w-4 h-4" />
            <span>Send</span>
          </TabsTrigger>
          <TabsTrigger value="receive" className="flex items-center space-x-2">
            <Wallet className="w-4 h-4" />
            <span>Receive</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="send" className="space-y-6">
          <Card className="card-gradient border-border">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-primary" />
                <span>Send SOL</span>
              </CardTitle>
              <CardDescription>Transfer SOL tokens to another wallet</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sender">From (Your Address)</Label>
                <Input
                  id="sender"
                  value={wallet.publicKey?.toBase58() || "Connect wallet to see address"}
                  readOnly
                  className="bg-muted border-border text-muted-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="receiver">To (Recipient Address)</Label>
                <Input
                  id="receiver"
                  ref={receiverRef}
                  placeholder="Enter recipient's wallet address"
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (SOL)</Label>
                <div className="relative">
                  <Input
                    id="amount"
                    ref={amountRef}
                    type="number"
                    placeholder="0.00"
                    step="0.001"
                    min="0"
                    className="bg-input border-border pr-12"
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
                    SOL
                  </div>
                </div>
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
                  <AlertDescription className={status.type === "success" ? "text-green-400" : "text-red-400"}>
                    {status.message}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={sendSOL}
                disabled={loading || !wallet.connected}
                className="w-full primary-gradient hover:opacity-90 transition-opacity"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send SOL
                  </>
                )}
              </Button>

              {!wallet.connected && (
                <p className="text-sm text-muted-foreground text-center">Connect your wallet to send transactions</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="receive" className="space-y-6">
          <Card className="card-gradient border-border">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wallet className="w-5 h-5 text-primary" />
                <span>Receive SOL</span>
              </CardTitle>
              <CardDescription>Share your wallet address to receive SOL tokens</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {wallet.connected ? (
                <>
                  {/* <div className="text-center space-y-4">
                    <div className="w-32 h-32 bg-muted rounded-lg flex items-center justify-center mx-auto">
                      <QrCode className="w-16 h-16 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">QR Code (Coming Soon)</p>
                  </div> */}

                  <div className="space-y-2">
                    <Label>Your Wallet Address</Label>
                    <div className="flex space-x-2">
                      <Input
                        value={wallet.publicKey?.toBase58() || ""}
                        readOnly
                        className="bg-input border-border font-mono text-sm"
                      />
                      <Button onClick={copyAddress} variant="outline" size="icon">
                        <Copy className="w-4 h-4" />
                      </Button>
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
                  <AlertDescription className={status.type === "success" ? "text-green-400" : "text-red-400"}>
                    {status.message}
                  </AlertDescription>
                </Alert>
              )}
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                    <h4 className="font-medium text-sm">How to receive SOL:</h4>
                    <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                      <li>Share your wallet address with the sender</li>
                      <li>Wait for the transaction to be confirmed</li>
                      <li>Check your balance to see the received tokens</li>
                    </ol>
                  </div>
                </>
              ) : (
                <div className="text-center space-y-4 py-8">
                  <Wallet className="w-16 h-16 text-muted-foreground mx-auto" />
                  <div>
                    <h3 className="text-lg font-semibold">Connect Your Wallet</h3>
                    <p className="text-muted-foreground">Connect your wallet to view your receiving address</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
