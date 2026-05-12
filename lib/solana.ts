import { Connection, PublicKey, LAMPORTS_PER_SOL, clusterApiUrl } from '@solana/web3.js';

export const NETWORK = 'devnet';
export const RPC_ENDPOINT = clusterApiUrl('devnet');

let _connection: Connection | null = null;

export function getConnection(): Connection {
  if (!_connection) {
    _connection = new Connection(RPC_ENDPOINT, 'confirmed');
  }
  return _connection;
}

/**
 * Request a devnet SOL airdrop for a given public key.
 * Returns the transaction signature or throws.
 */
export async function requestDevnetAirdrop(pubkey: PublicKey): Promise<string> {
  const connection = getConnection();
  const sig = await connection.requestAirdrop(pubkey, 1 * LAMPORTS_PER_SOL);
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
  await connection.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, 'confirmed');
  return sig;
}

/**
 * Returns SOL balance in SOL (not lamports).
 */
export async function getWalletBalance(pubkey: PublicKey): Promise<number> {
  // Demo Mode Bypass: check for mock balance first
  if (typeof window !== 'undefined') {
    if ((window as any).__MOCK_BALANCE__ !== undefined) {
      return (window as any).__MOCK_BALANCE__;
    }
    if (localStorage.getItem('sqa_demo_mode') === 'true') {
      return 5.0;
    }
  }

  const connection = getConnection();
  try {
    const lamports = await connection.getBalance(pubkey);
    return lamports / LAMPORTS_PER_SOL;
  } catch (err) {
    console.error('Failed to fetch real balance:', err);
    return 0;
  }
}

/**
 * Opens Solana Explorer for a transaction on devnet.
 */
export function explorerUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}
