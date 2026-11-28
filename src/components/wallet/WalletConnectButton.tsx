'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Wallet, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { useWalletContext } from '@/contexts/WalletProvider';
import { WalletType, WalletInfo } from '@/types/wallet.types';

// Wallet type configuration
const walletConfig = {
  phantom: {
    name: 'Phantom',
    description: 'Most popular Solana wallet',
    icon: '/wallet-icons/phantom.svg',
    color: 'from-purple-500 to-purple-700',
    isPopular: true,
  },
  solflare: {
    name: 'Solflare',
    description: 'Secure and reliable wallet',
    icon: '/wallet-icons/solflare.svg',
    color: 'from-blue-500 to-blue-700',
    isPopular: true,
  },
  backpack: {
    name: 'Backpack',
    description: 'Exchange and wallet in one',
    icon: '/wallet-icons/backpack.svg',
    color: 'from-orange-500 to-orange-700',
    isPopular: false,
  },
  ledger: {
    name: 'Ledger',
    description: 'Hardware wallet support',
    icon: '/wallet-icons/ledger.svg',
    color: 'from-gray-600 to-gray-800',
    isPopular: false,
  },
};

interface WalletOptionProps {
  type: WalletType;
  onSelect: (type: WalletType) => void;
  isLoading: boolean;
}

function WalletOption({ type, onSelect, isLoading }: WalletOptionProps) {
  const config = walletConfig[type];

  return (
    <button
      onClick={() => onSelect(type)}
      disabled={isLoading}
      className="relative w-full p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center`}>
            {type === 'phantom' && <div className="w-6 h-6 bg-white rounded-full" />}
            {type === 'solflare' && <div className="w-6 h-6 bg-yellow-400 rounded-sm" />}
            {type === 'backpack' && <div className="w-6 h-6 bg-white rounded" />}
            {type === 'ledger' && <div className="w-6 h-6 bg-white rounded-full" />}
          </div>
          <div className="text-left">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">{config.name}</h3>
              {config.isPopular && (
                <Badge variant="secondary" className="text-xs">Popular</Badge>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{config.description}</p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors" />
      </div>
    </button>
  );
}

interface ConnectedWalletInfoProps {
  wallet: WalletInfo;
  onDisconnect: () => void;
  onSwitch: () => void;
}

function ConnectedWalletInfo({ wallet, onDisconnect, onSwitch }: ConnectedWalletInfoProps) {
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatBalance = (balance: number) => {
    return balance.toFixed(4);
  };

  return (
    <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
      <div className="flex-1">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-gray-900 dark:text-white">{wallet.name}</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">({formatAddress(wallet.address)})</span>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {formatBalance(wallet.balance)} SOL
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Button variant="outline" size="sm" onClick={onSwitch}>
          Switch
        </Button>
        <Button variant="destructive" size="sm" onClick={onDisconnect}>
          Disconnect
        </Button>
      </div>
    </div>
  );
}

export function WalletConnectButton() {
  const {
    connectWallet,
    disconnectWallet,
    getActiveWallet,
    isConnecting,
    connectionError,
    clearError,
    wallets,
  } = useWalletContext();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const activeWallet = getActiveWallet();

  const handleWalletSelect = async (walletType: WalletType) => {
    setSelectedWallet(walletType);
    setIsLoading(true);
    clearError();

    try {
      await connectWallet(walletType);
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsLoading(false);
      setSelectedWallet(null);
    }
  };

  const handleDisconnect = async () => {
    if (activeWallet) {
      await disconnectWallet(activeWallet.id);
    }
  };

  const handleSwitchWallet = () => {
    setIsOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    if (!open && !isLoading) {
      setIsOpen(false);
      setSelectedWallet(null);
    }
  };

  if (activeWallet) {
    return (
      <ConnectedWalletInfo
        wallet={activeWallet}
        onDisconnect={handleDisconnect}
        onSwitch={handleSwitchWallet}
      />
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogTrigger asChild>
        <Button
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium"
          disabled={isConnecting}
        >
          {isConnecting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Wallet className="w-4 h-4 mr-2" />
              Connect Wallet
            </>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Wallet className="w-5 h-5" />
            <span>Connect Your Wallet</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {connectionError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{connectionError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Choose a wallet to connect
            </h3>

            {Object.keys(walletConfig).map((walletType) => (
              <WalletOption
                key={walletType}
                type={walletType as WalletType}
                onSelect={handleWalletSelect}
                isLoading={isLoading && selectedWallet === walletType}
              />
            ))}
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
              <p>
                <strong>Security Note:</strong> This platform is non-custodial. You maintain full control of your private keys at all times.
              </p>
              <p>
                <strong>New to Solana?</strong> Download Phantom or Solflare wallet to get started.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}