/**
 * Comprehensive wallet types for Solana trading platform
 * These types define the structure for wallet management, multi-wallet support,
 * and secure key handling in the trading intelligence platform
 */

export type WalletType = 'phantom' | 'solflare' | 'backpack' | 'ledger' | 'imported';

export interface WalletInfo {
  id: string;
  name: string;
  type: WalletType;
  address: string;
  publicKey: string;
  balance: number;
  isConnected: boolean;
  lastConnected?: Date;
  isHardware?: boolean;
  icon?: string;
}

export interface WalletConnectionState {
  wallets: WalletInfo[];
  activeWalletId: string | null;
  isConnecting: boolean;
  connectionError: string | null;
  network: 'mainnet-beta' | 'devnet' | 'testnet';
}

export interface SecureKeyData {
  encryptedPrivateKey: string;
  salt: string;
  iv: string;
  algorithm: string;
  createdAt: Date;
  lastShown?: Date; // Track when private key was last displayed for one-time display logic
}

export interface WalletImportData {
  name: string;
  privateKey: string;
  password?: string;
}

export interface WalletExportData {
  walletInfo: WalletInfo;
  encryptedData: SecureKeyData;
  requiresPassword: boolean;
}

export interface WalletAction {
  type: 'CONNECT_WALLET' | 'DISCONNECT_WALLET' | 'SWITCH_WALLET' | 'IMPORT_WALLET' | 'EXPORT_WALLET' | 'UPDATE_BALANCE' | 'SET_ERROR' | 'CLEAR_ERROR';
  payload: any;
}

export interface TransactionPayload {
  from: string;
  to: string;
  amount: number;
  tokenMint?: string;
  memo?: string;
  priorityFee?: number;
}

export interface WalletTransaction {
  id: string;
  signature: string;
  timestamp: Date;
  type: 'swap' | 'transfer' | 'stake' | 'mint';
  status: 'pending' | 'confirmed' | 'failed';
  from: string;
  to: string;
  amount: number;
  tokenMint?: string;
  fee: number;
  error?: string;
}

export interface MultiWalletPortfolio {
  totalValueUSD: number;
  totalSol: number;
  tokens: Array<{
    mint: string;
    symbol: string;
    name: string;
    amount: number;
    valueUSD: number;
    walletId: string;
  }>;
  transactions: WalletTransaction[];
}

export interface WalletSecuritySettings {
  autoLock: boolean;
  autoLockMinutes: number;
  requirePasswordForActions: boolean;
  allowPrivateKeysExport: boolean;
  showBalanceOnConnect: boolean;
}

export interface WalletNotificationSettings {
  transactions: boolean;
  priceAlerts: boolean;
  connectionStatus: boolean;
  securityAlerts: boolean;
}

// Wallet adapter compatibility types
export interface AdapterWallet {
  adapter: any;
  publicKey: {
    toBase58String(): string;
    toString(): string;
  };
  connected: boolean;
  connecting: boolean;
  disconnect(): Promise<void>;
  signTransaction(transaction: any): Promise<any>;
  signAllTransactions(transactions: any[]): Promise<any[]>;
}

// Error types
export type WalletError =
  | 'USER_REJECTED'
  | 'WALLET_NOT_FOUND'
  | 'CONNECTION_FAILED'
  | 'INVALID_PRIVATE_KEY'
  | 'NETWORK_ERROR'
  | 'INSUFFICIENT_FUNDS'
  | 'TRANSACTION_FAILED'
  | 'ENCRYPTION_FAILED'
  | 'DECRYPTION_FAILED';

export interface WalletErrorDetails {
  code: WalletError;
  message: string;
  details?: any;
  timestamp: Date;
}