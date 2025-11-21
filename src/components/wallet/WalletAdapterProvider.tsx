'use client';

import React, { useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  BackpackWalletAdapter,
  LedgerWalletAdapter,
} from '@solana/wallet-adapter-wallets';

// Import wallet adapter styles
import '@solana/wallet-adapter-react-ui/styles.css';

const NETWORK = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'mainnet-beta';

// RPC endpoints for different networks
const RPC_ENDPOINTS = {
  'mainnet-beta': [
    process.env.NEXT_PUBLIC_HELIUS_RPC || 'https://api.mainnet-beta.solana.com',
    'https://solana-api.projectserum.com',
    'https://rpc.ankr.com/solana',
  ],
  'devnet': [
    'https://api.devnet.solana.com',
  ],
  'testnet': [
    'https://api.testnet.solana.com',
  ],
};

interface WalletAdapterProviderProps {
  children: React.ReactNode;
}

export function SolanaWalletAdapterProvider({ children }: WalletAdapterProviderProps) {
  // You can also provide a custom RPC endpoint
  const endpoint = useMemo(() => RPC_ENDPOINTS[NETWORK as keyof typeof RPC_ENDPOINTS][0], [NETWORK]);

  // @solana/wallet-adapter-wallets includes all wallet adapters
  // or you can include individual wallet adapters
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
      new BackpackWalletAdapter(),
      new LedgerWalletAdapter(),
    ],
    []
  );

  const onError = (error: Error) => {
    console.error('Wallet adapter error:', error);
    // TODO: Implement proper error reporting/logging
  };

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} onError={onError} autoConnect={false}>
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

// Custom hook to get connection configuration
export function useConnectionConfig() {
  return {
    network: NETWORK,
    endpoint: RPC_ENDPOINTS[NETWORK as keyof typeof RPC_ENDPOINTS][0],
    fallbackEndpoints: RPC_ENDPOINTS[NETWORK as keyof typeof RPC_ENDPOINTS].slice(1),
  };
}