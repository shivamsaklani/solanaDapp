import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";  
import { Connection, PublicKey } from '@solana/web3.js';
const DAppInfoCard = ({publicKey}:{publicKey:string}) => {
  const [mintAccount, setMintAccount] = useState(null);
  const [solanaAccess, setSolanaAccess] = useState(null);


// Initialize Solana connection
const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');

async function getSolanaAccessDetails(walletAddress:string) {
  try {
    const publicKey = new PublicKey(walletAddress);

    // Fetch the balance of the wallet
    const balance = await connection.getBalance(publicKey);

   
    return `Balance: ${balance / 1000000000} SOL`; // Converts lamports to SOL (1 SOL = 10^9 lamports)
  } catch (error) {
    console.error('Error fetching Solana access details:', error);
    return null;
  }
}

async function getMintAccount(walletAddress:string) {
  try {
    const publicKey = new PublicKey(walletAddress);
    const tokenAccounts = await connection.getTokenAccountsByOwner(publicKey, { programId: new PublicKey('TokenkegQfeZyiNwAJbN8FNVrtp8vRtxwW9FxtF1J3lPq') });
    
    if (tokenAccounts.value.length === 0) {
      throw new Error('No token accounts found for this wallet.');
    }

    // Assuming the first token account is the desired mint
    const mintAddress = tokenAccounts.value[0].account.data;
    return mintAddress;  // This is the mint address (could be used for specific tokens)
  } catch (error) {
    console.error('Error fetching mint account:', error);
    return null;
  }
}


  useEffect(() => {
    const fetchSolanaData = async () => {
      try {
        const mint = await getMintAccount(publicKey); 
        const access = await getSolanaAccessDetails(publicKey); 
    
      } catch (error) {
        console.error("Error fetching Solana account details:", error);
      }
    };

    fetchSolanaData();
  }, []);

  return (
    <Card className="card-gradient border-border">
      <CardContent className="space-y-4">

        {/* Show mint account and Solana access */}
        {mintAccount && solanaAccess ? (
          <div className="space-y-4 pt-4">
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-primary">Mint Account:</div>
              <div className="text-sm text-muted-foreground">{mintAccount}</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-primary">Solana Access:</div>
              <div className="text-sm text-muted-foreground">{solanaAccess}</div>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground">Loading Solana data...</div>
        )}
      </CardContent>
    </Card>
  );
};

export default DAppInfoCard;
