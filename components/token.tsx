"use client"

import { useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Alert, AlertDescription } from "./ui/alert"

import { Keypair, SystemProgram, Transaction } from "@solana/web3.js"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import {
  TOKEN_2022_PROGRAM_ID,
  getMintLen,
  createInitializeMetadataPointerInstruction,
  createInitializeMintInstruction,
  TYPE_SIZE,
  LENGTH_SIZE,
  ExtensionType,
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
} from "@solana/spl-token"
import { createInitializeInstruction, pack } from "@solana/spl-token-metadata"
import { Coins, Loader2, CheckCircle, AlertCircle, Upload } from "lucide-react"
import { TokenImage } from "./TokenImage"

export function Token() {
  const { connection } = useConnection()
  const wallet = useWallet()
 const [nameRef,setnameRef]=useState<string>("");
 const [symbolRef,setsymbolRef]=useState<string>("");
 const [imageUrlRef,setimageUrlRef]=useState<string>("");
 const [supplyRef,setsupplyRef]=useState<string>("");
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  })

  async function createToken() {
    if (!wallet.publicKey) {
      setStatus({ type: "error", message: "Please connect your wallet first" })
      return
    }

    const name = nameRef
    const symbol = symbolRef
    const imageUrl = imageUrlRef
    const supply = supplyRef

    if (!name || !symbol || !supply) {
      setStatus({ type: "error", message: "Please fill in all required fields" })
      return
    }

    const supplyAmount = Number.parseInt(supply)
    if (isNaN(supplyAmount) || supplyAmount <= 0) {
      setStatus({ type: "error", message: "Please enter a valid supply amount" })
      return
    }

    setLoading(true)
    setStatus({ type: null, message: "" })

    try {
      const mintKeypair = Keypair.generate()
      const tokenData = {
        mint: mintKeypair.publicKey,
        name: name,
        symbol: symbol,
        uri: imageUrl || "",
        additionalMetadata: [],
      }

      const mintLen = getMintLen([ExtensionType.MetadataPointer])
      const tokenLen = TYPE_SIZE + LENGTH_SIZE + pack(tokenData).length
      const lamports = await connection.getMinimumBalanceForRentExemption(mintLen + tokenLen)

      const transaction = new Transaction().add(
        SystemProgram.createAccount({
          fromPubkey: wallet.publicKey,
          newAccountPubkey: mintKeypair.publicKey,
          space: mintLen,
          lamports,
          programId: TOKEN_2022_PROGRAM_ID,
        }),
        createInitializeMetadataPointerInstruction(
          mintKeypair.publicKey,
          wallet.publicKey,
          mintKeypair.publicKey,
          TOKEN_2022_PROGRAM_ID,
        ),
        createInitializeMintInstruction(mintKeypair.publicKey, 9, wallet.publicKey, null, TOKEN_2022_PROGRAM_ID),
        createInitializeInstruction({
          programId: TOKEN_2022_PROGRAM_ID,
          mint: mintKeypair.publicKey,
          metadata: mintKeypair.publicKey,
          name: tokenData.name,
          symbol: tokenData.symbol,
          uri: tokenData.uri,
          mintAuthority: wallet.publicKey,
          updateAuthority: wallet.publicKey,
        }),
      )

      transaction.feePayer = wallet.publicKey
      transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
      transaction.partialSign(mintKeypair)

      await wallet.sendTransaction(transaction, connection)

      // create associated token account and mint tokens
      const associatedToken = getAssociatedTokenAddressSync(
        mintKeypair.publicKey,
        wallet.publicKey,
        false,
        TOKEN_2022_PROGRAM_ID,
      )

      const mintTokenTransaction = new Transaction().add(
        createAssociatedTokenAccountInstruction(
          wallet.publicKey,
          associatedToken,
          wallet.publicKey,
          mintKeypair.publicKey,
          TOKEN_2022_PROGRAM_ID,
        ),
      )

      await wallet.sendTransaction(mintTokenTransaction, connection)

      const mintSupplyTransaction = new Transaction().add(
        createMintToInstruction(
          mintKeypair.publicKey,
          associatedToken,
          wallet.publicKey,
          supplyAmount,
          [],
          TOKEN_2022_PROGRAM_ID,
        ),
      )

      await wallet.sendTransaction(mintSupplyTransaction, connection)

      setStatus({
        type: "success",
        message: `Token created successfully! Mint address: ${mintKeypair.publicKey.toBase58().slice(0, 8)}...`,
      })

      // Clear form
      setimageUrlRef("");
      setnameRef("");
      setsymbolRef("");
      setsupplyRef("");
    } catch (error) {
      console.error("Token creation failed:", error)
      setStatus({
        type: "error",
        message: "Token creation failed. Please check your inputs and try again.",
      })
    } finally {
      setLoading(false)
    }
  }
  

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-balance">Create SPL Token</h1>
        <p className="text-muted-foreground">Create your own Solana token with custom metadata</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="card-gradient border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Coins className="w-5 h-5 text-primary" />
              <span>Token Details</span>
            </CardTitle>
            <CardDescription>Configure your token's basic information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Token Name *</Label>
                <Input
                  id="name"
                 value={nameRef}
                 onChange={(e)=> setnameRef(e.target.value)}
                  placeholder="e.g., My Awesome Token"
                  className="bg-input border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="symbol">Symbol *</Label>
                <Input id="symbol" 
                 value={symbolRef}
                 onChange={(e)=> setsymbolRef(e.target.value)}
                 placeholder="e.g., MAT" className="bg-input border-border" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL (Optional)</Label>
              <Input
                id="imageUrl"
                 value={imageUrlRef}
                 onChange={(e)=> setimageUrlRef(e.target.value)}
                type="url"
                placeholder="https://example.com/token-image.png"
                className="bg-input border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="supply">Initial Supply *</Label>
              <Input
                id="supply"
                
                 value={supplyRef}
                 onChange={(e)=> setsupplyRef(e.target.value)}
                type="number"
                placeholder="1000000"
                className="bg-input border-border"
              />
            </div>

            {status.type && (
              <Alert
                className={
                  status.type === "success" ? "border-green-500/50 bg-green-500/10" : "border-red-500/50 bg-red-500/10"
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
              onClick={createToken}
              disabled={loading || !wallet.connected}
              className="w-full primary-gradient hover:opacity-90 transition-opacity"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Token...
                </>
              ) : (
                <>
                  <Coins className="w-4 h-4 mr-2" />
                  Create Token
                </>
              )}
            </Button>

            {!wallet.connected && (
              <p className="text-sm text-muted-foreground text-center">Connect your wallet to create a token</p>
            )}
          </CardContent>
        </Card>

        <Card className="card-gradient border-border">
          <CardHeader>
            <CardTitle>Token Preview</CardTitle>
            <CardDescription>Preview how your token will appear</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center">
              <div className="w-24 h-24 bg-muted rounded-full relative items-center justify-center">
               <TokenImage imageUrl={imageUrlRef}/>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold">{nameRef}</h3>
                <p className="text-sm text-muted-foreground">{symbolRef}</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Network</span>
                  <span className="text-sm font-medium">Solana Devnet</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Standard</span>
                  <span className="text-sm font-medium">SPL Token 2022</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Decimals</span>
                  <span className="text-sm font-medium">9</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="card-gradient border-border">
        <CardHeader>
          <CardTitle>Important Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-sm text-muted-foreground">
              This will create a new SPL Token 2022 on Solana Devnet with metadata support.
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-sm text-muted-foreground">
              You will be the mint authority and can create additional tokens later.
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-sm text-muted-foreground">
              The initial supply will be minted to your associated token account.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
