'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js';
import { useWallet, WalletContextState } from '@solana/wallet-adapter-react';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  BackpackWalletAdapter,
  LedgerWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import {
  WalletInfo,
  WalletConnectionState,
  WalletAction,
  SecureKeyData,
  WalletImportData,
  WalletError,
  WalletErrorDetails,
  MultiWalletPortfolio,
  AdapterWallet
} from '@/types/wallet.types';

// Initial state
const initialState: WalletConnectionState = {
  wallets: [],
  activeWalletId: null,
  isConnecting: false,
  connectionError: null,
  network: 'mainnet-beta',
};

// Reducer function
function walletReducer(state: WalletConnectionState, action: WalletAction): WalletConnectionState {
  switch (action.type) {
    case 'CONNECT_WALLET':
      return {
        ...state,
        wallets: [...state.wallets, action.payload],
        activeWalletId: action.payload.id,
        isConnecting: false,
        connectionError: null,
      };

    case 'DISCONNECT_WALLET':
      return {
        ...state,
        wallets: state.wallets.filter(w => w.id !== action.payload),
        activeWalletId: state.activeWalletId === action.payload ? null : state.activeWalletId,
        connectionError: null,
      };

    case 'SWITCH_WALLET':
      return {
        ...state,
        activeWalletId: action.payload,
        connectionError: null,
      };

    case 'IMPORT_WALLET':
      return {
        ...state,
        wallets: [...state.wallets, action.payload],
        connectionError: null,
      };

    case 'EXPORT_WALLET':
      return state; // Export doesn't change state, handled elsewhere

    case 'UPDATE_BALANCE':
      return {
        ...state,
        wallets: state.wallets.map(wallet =>
          wallet.id === action.payload.walletId
            ? { ...wallet, balance: action.payload.balance }
            : wallet
        ),
      };

    case 'SET_ERROR':
      return {
        ...state,
        connectionError: action.payload,
        isConnecting: false,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        connectionError: null,
      };

    default:
      return state;
  }
}

// Create context
interface WalletContextType extends WalletConnectionState {
  // Connection methods
  connectWallet: (walletType: string) => Promise<void>;
  disconnectWallet: (walletId: string) => Promise<void>;
  switchWallet: (walletId: string) => void;

  // Import/Export methods
  importWallet: (importData: WalletImportData) => Promise<void>;
  exportWallet: (walletId: string, password?: string) => Promise<any>;

  // Utility methods
  getActiveWallet: () => WalletInfo | null;
  getWalletBalance: (walletId: string) => Promise<number>;
  getAllWalletsBalance: () => Promise<number>;
  refreshAllBalances: () => Promise<void>;

  // Security methods
  showPrivateKey: (walletId: string, password: string) => Promise<string | null>;
  validatePassword: (password: string) => Promise<boolean>;

  // Portfolio methods
  getPortfolio: () => Promise<MultiWalletPortfolio>;

  // Error handling
  clearError: () => void;

  // Wallet adapter integration
  walletAdapterState: WalletContextState;
  connection: Connection;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

// Wallet adapters configuration
const walletAdapters = {
  phantom: new PhantomWalletAdapter(),
  solflare: new SolflareWalletAdapter(),
  backpack: new BackpackWalletAdapter(),
  ledger: new LedgerWalletAdapter(),
};

// Provider component
export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(walletReducer, initialState);
  const [connection] = useState(() => new Connection(clusterApiUrl('mainnet-beta'), 'confirmed'));
  const walletAdapterState = useWallet();

  // Local storage keys
  const STORAGE_KEYS = {
    WALLETS: 'solana_wallets',
    ACTIVE_WALLET: 'active_wallet_id',
    ENCRYPTED_KEYS: 'encrypted_wallet_keys',
  };

  // Load saved wallets from localStorage on mount
  useEffect(() => {
    const savedWallets = localStorage.getItem(STORAGE_KEYS.WALLETS);
    const savedActiveWallet = localStorage.getItem(STORAGE_KEYS.ACTIVE_WALLET);

    if (savedWallets) {
      try {
        const wallets: WalletInfo[] = JSON.parse(savedWallets);
        wallets.forEach(wallet => {
          dispatch({ type: 'CONNECT_WALLET', payload: wallet });
        });

        if (savedActiveWallet) {
          dispatch({ type: 'SWITCH_WALLET', payload: savedActiveWallet });
        }
      } catch (error) {
        console.error('Failed to load saved wallets:', error);
      }
    }
  }, []);

  // Save wallets to localStorage whenever they change
  useEffect(() => {
    if (state.wallets.length > 0) {
      localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(state.wallets));
      if (state.activeWalletId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_WALLET, state.activeWalletId);
      }
    }
  }, [state.wallets, state.activeWalletId]);

  // Generate unique wallet ID
  const generateWalletId = (): string => {
    return `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // Encrypt private key using Web Crypto API
  const encryptPrivateKey = async (privateKey: string, password: string): Promise<SecureKeyData> => {
    try {
      const encoder = new TextEncoder();
      const passwordBuffer = encoder.encode(password);

      // Generate salt
      const salt = crypto.getRandomValues(new Uint8Array(16));

      // Derive key using PBKDF2
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        'PBKDF2',
        false,
        ['deriveBits', 'deriveKey']
      );

      const key = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt,
          iterations: 100000,
          hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt']
      );

      // Generate IV
      const iv = crypto.getRandomValues(new Uint8Array(12));

      // Encrypt the private key
      const privateKeyBuffer = encoder.encode(privateKey);
      const encryptedBuffer = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        privateKeyBuffer
      );

      return {
        encryptedPrivateKey: btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer))),
        salt: btoa(String.fromCharCode(...salt)),
        iv: btoa(String.fromCharCode(...iv)),
        algorithm: 'AES-GCM',
        createdAt: new Date(),
      };
    } catch (error) {
      throw new Error('Failed to encrypt private key');
    }
  };

  // Decrypt private key
  const decryptPrivateKey = async (encryptedData: SecureKeyData, password: string): Promise<string> => {
    try {
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const passwordBuffer = encoder.encode(password);

      // Convert base64 strings back to buffers
      const salt = new Uint8Array(atob(encryptedData.salt).split('').map(c => c.charCodeAt(0)));
      const iv = new Uint8Array(atob(encryptedData.iv).split('').map(c => c.charCodeAt(0)));
      const encryptedBuffer = new Uint8Array(atob(encryptedData.encryptedPrivateKey).split('').map(c => c.charCodeAt(0)));

      // Derive key
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        'PBKDF2',
        false,
        ['deriveBits', 'deriveKey']
      );

      const key = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt,
          iterations: 100000,
          hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
      );

      // Decrypt
      const decryptedBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        encryptedBuffer
      );

      return decoder.decode(decryptedBuffer);
    } catch (error) {
      throw new Error('Failed to decrypt private key - invalid password or corrupted data');
    }
  };

  // Connect wallet using wallet adapter
  const connectWallet = async (walletType: string): Promise<void> => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      dispatch({ type: 'CLEAR_ERROR' });

      const adapter = walletAdapters[walletType as keyof typeof walletAdapters];
      if (!adapter) {
        throw new Error(`Wallet type ${walletType} not supported`);
      }

      dispatch({ type: 'SET_ERROR', payload: null });
      dispatch({ type: 'CLEAR_ERROR' });

      // Connect to wallet
      await adapter.connect();

      if (!adapter.publicKey) {
        throw new Error('Failed to get public key from wallet');
      }

      // Get wallet balance
      const balance = await connection.getBalance(adapter.publicKey);
      const balanceInSol = balance / 1e9;

      // Create wallet info
      const walletInfo: WalletInfo = {
        id: generateWalletId(),
        name: `${walletType.charAt(0).toUpperCase() + walletType.slice(1)} Wallet`,
        type: walletType as WalletType,
        address: adapter.publicKey.toBase58String(),
        publicKey: adapter.publicKey.toString(),
        balance: balanceInSol,
        isConnected: true,
        lastConnected: new Date(),
        isHardware: walletType === 'ledger',
        icon: `/wallet-icons/${walletType}.svg`,
      };

      dispatch({ type: 'CONNECT_WALLET', payload: walletInfo });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to connect wallet';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  // Disconnect wallet
  const disconnectWallet = async (walletId: string): Promise<void> => {
    try {
      const wallet = state.wallets.find(w => w.id === walletId);
      if (wallet && wallet.type !== 'imported') {
        // Disconnect from wallet adapter if it's a hardware/software wallet
        const adapter = walletAdapters[wallet.type as keyof typeof walletAdapters];
        if (adapter && adapter.connected) {
          await adapter.disconnect();
        }
      }

      dispatch({ type: 'DISCONNECT_WALLET', payload: walletId });

      // Remove from localStorage
      const savedWallets = localStorage.getItem(STORAGE_KEYS.WALLETS);
      if (savedWallets) {
        const wallets: WalletInfo[] = JSON.parse(savedWallets);
        const filteredWallets = wallets.filter(w => w.id !== walletId);
        localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(filteredWallets));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to disconnect wallet';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  // Switch active wallet
  const switchWallet = (walletId: string): void => {
    const wallet = state.wallets.find(w => w.id === walletId);
    if (wallet) {
      dispatch({ type: 'SWITCH_WALLET', payload: walletId });
    } else {
      dispatch({ type: 'SET_ERROR', payload: 'Wallet not found' });
    }
  };

  // Import wallet from private key
  const importWallet = async (importData: WalletImportData): Promise<void> => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });

      // Validate private key (basic validation)
      if (!importData.privateKey || importData.privateKey.length < 32) {
        throw new Error('Invalid private key format');
      }

      // Create key pair from private key (simplified validation)
      // In production, use proper Solana key derivation
      const publicKey = 'imported_' + Math.random().toString(36).substr(2, 44); // Mock public key

      // Encrypt the private key if password is provided
      let encryptedData: SecureKeyData | null = null;
      if (importData.password) {
        encryptedData = await encryptPrivateKey(importData.privateKey, importData.password);
      }

      const walletInfo: WalletInfo = {
        id: generateWalletId(),
        name: importData.name || 'Imported Wallet',
        type: 'imported',
        address: publicKey,
        publicKey: publicKey,
        balance: 0,
        isConnected: true,
        lastConnected: new Date(),
        isHardware: false,
        icon: '/wallet-icons/imported.svg',
      };

      dispatch({ type: 'IMPORT_WALLET', payload: walletInfo });

      // Store encrypted key if provided
      if (encryptedData) {
        const encryptedKeys = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENCRYPTED_KEYS) || '{}');
        encryptedKeys[walletInfo.id] = encryptedData;
        localStorage.setItem(STORAGE_KEYS.ENCRYPTED_KEYS, JSON.stringify(encryptedKeys));
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to import wallet';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  // Export wallet
  const exportWallet = async (walletId: string, password?: string): Promise<any> => {
    try {
      const wallet = state.wallets.find(w => w.id === walletId);
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      if (wallet.type === 'imported') {
        const encryptedKeys = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENCRYPTED_KEYS) || '{}');
        const encryptedData = encryptedKeys[walletId];

        if (!encryptedData) {
          throw new Error('No encrypted data found for this wallet');
        }

        if (!password) {
          throw new Error('Password required for export');
        }

        const privateKey = await decryptPrivateKey(encryptedData, password);
        return {
          walletInfo: wallet,
          privateKey: privateKey,
        };
      } else {
        // For hardware/software wallets, return wallet info only
        return {
          walletInfo: wallet,
          message: 'Hardware wallets cannot export private keys. Use the wallet\'s native export functionality.',
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to export wallet';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  };

  // Get active wallet
  const getActiveWallet = (): WalletInfo | null => {
    return state.wallets.find(w => w.id === state.activeWalletId) || null;
  };

  // Get wallet balance
  const getWalletBalance = async (walletId: string): Promise<number> => {
    try {
      const wallet = state.wallets.find(w => w.id === walletId);
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      const publicKey = new PublicKey(wallet.publicKey);
      const balance = await connection.getBalance(publicKey);
      const balanceInSol = balance / 1e9;

      dispatch({ type: 'UPDATE_BALANCE', payload: { walletId, balance: balanceInSol });
      return balanceInSol;
    } catch (error) {
      console.error('Failed to get wallet balance:', error);
      return 0;
    }
  };

  // Get all wallets balance
  const getAllWalletsBalance = async (): Promise<number> => {
    let totalBalance = 0;
    for (const wallet of state.wallets) {
      totalBalance += await getWalletBalance(wallet.id);
    }
    return totalBalance;
  };

  // Refresh all balances
  const refreshAllBalances = async (): Promise<void> => {
    for (const wallet of state.wallets) {
      await getWalletBalance(wallet.id);
    }
  };

  // Show private key (one-time display)
  const showPrivateKey = async (walletId: string, password: string): Promise<string | null> => {
    try {
      const wallet = state.wallets.find(w => w.id === walletId);
      if (!wallet || wallet.type !== 'imported') {
        throw new Error('Private key access not available for this wallet type');
      }

      const encryptedKeys = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENCRYPTED_KEYS) || '{}');
      const encryptedData = encryptedKeys[walletId];

      if (!encryptedData) {
        throw new Error('No encrypted data found');
      }

      // Check if key was recently shown (one-time display logic)
      if (encryptedData.lastShown) {
        const timeSinceShown = Date.now() - new Date(encryptedData.lastShown).getTime();
        const oneHourMs = 60 * 60 * 1000;

        if (timeSinceShown < oneHourMs) {
          throw new Error('Private key was recently displayed. For security, wait before requesting again.');
        }
      }

      const privateKey = await decryptPrivateKey(encryptedData, password);

      // Update last shown timestamp
      encryptedData.lastShown = new Date();
      const updatedKeys = { ...encryptedKeys, [walletId]: encryptedData };
      localStorage.setItem(STORAGE_KEYS.ENCRYPTED_KEYS, JSON.stringify(updatedKeys));

      return privateKey;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to show private key';
      throw new Error(errorMessage);
    }
  };

  // Validate password
  const validatePassword = async (password: string): Promise<boolean> => {
    try {
      const encryptedKeys = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENCRYPTED_KEYS) || '{}');
      const firstKey = Object.values(encryptedKeys)[0] as SecureKeyData;

      if (!firstKey) {
        return password.length > 0; // No keys saved, any password is valid for new import
      }

      await decryptPrivateKey(firstKey, password);
      return true;
    } catch (error) {
      return false;
    }
  };

  // Get portfolio overview
  const getPortfolio = async (): Promise<MultiWalletPortfolio> => {
    const totalSol = await getAllWalletsBalance();
    const totalValueUSD = totalSol * 150; // Mock SOL price calculation

    return {
      totalValueUSD,
      totalSol,
      tokens: [], // TODO: Implement token holdings
      transactions: [], // TODO: Implement transaction history
    };
  };

  // Clear error
  const clearError = (): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value: WalletContextType = {
    ...state,
    connectWallet,
    disconnectWallet,
    switchWallet,
    importWallet,
    exportWallet,
    getActiveWallet,
    getWalletBalance,
    getAllWalletsBalance,
    refreshAllBalances,
    showPrivateKey,
    validatePassword,
    getPortfolio,
    clearError,
    walletAdapterState,
    connection,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

// Hook to use wallet context
export function useWalletContext() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWalletContext must be used within a WalletProvider');
  }
  return context;
}

// Custom hooks for specific functionality
export function useActiveWallet() {
  const { getActiveWallet } = useWalletContext();
  return getActiveWallet();
}

export function useWalletBalance(walletId?: string) {
  const { getWalletBalance, getActiveWallet } = useWalletContext();
  const activeWallet = getActiveWallet();
  const targetWalletId = walletId || activeWallet?.id;

  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (targetWalletId) {
      setLoading(true);
      getWalletBalance(targetWalletId)
        .then(setBalance)
        .finally(() => setLoading(false));
    }
  }, [targetWalletId, getWalletBalance]);

  return { balance, loading };
}

export function usePortfolio() {
  const { getPortfolio } = useWalletContext();
  const [portfolio, setPortfolio] = useState<MultiWalletPortfolio | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    getPortfolio()
      .then(setPortfolio)
      .finally(() => setLoading(false));
  }, [getPortfolio]);

  return { portfolio, loading };
}