'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { PrivateKeyViewDialog } from '@/components/wallet/PrivateKeyViewDialog';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Wallet,
  Plus,
  MoreHorizontal,
  Download,
  Eye,
  Copy,
  RefreshCw,
  Shield,
  Zap,
  AlertCircle,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';
import { useWalletContext } from '@/contexts/WalletProvider';
import { WalletInfo, WalletType } from '@/types/wallet.types';

interface WalletCardProps {
  wallet: WalletInfo;
  isActive: boolean;
  onSelect: () => void;
  onDisconnect: () => void;
  onRefresh: () => void;
  onExport: () => void;
  onViewKey: () => void;
}

function WalletCard({
  wallet,
  isActive,
  onSelect,
  onDisconnect,
  onRefresh,
  onExport,
  onViewKey,
}: WalletCardProps) {
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatBalance = (balance: number) => {
    return balance.toFixed(4);
  };

  const getWalletIcon = (type: WalletType) => {
    switch (type) {
      case 'phantom':
        return '🟣';
      case 'solflare':
        return '🔷';
      case 'backpack':
        return '🟠';
      case 'ledger':
        return '⚫';
      case 'imported':
        return '🔑';
      default:
        return '💼';
    }
  };

  const getSecurityBadge = (wallet: WalletInfo) => {
    if (wallet.isHardware) {
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <Shield className="w-3 h-3 mr-1" />
          Hardware
        </Badge>
      );
    }

    if (wallet.type === 'imported') {
      return (
        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
          <AlertCircle className="w-3 h-3 mr-1" />
          Imported
        </Badge>
      );
    }

    return (
      <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
        <Zap className="w-3 h-3 mr-1" />
        Software
      </Badge>
    );
  };

  return (
    <Card className={`transition-all duration-200 hover:shadow-md ${
      isActive ? 'ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-gray-900' : ''
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={`/wallet-icons/${wallet.type}.svg`} />
              <AvatarFallback className="text-lg">
                {getWalletIcon(wallet.type)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <CardTitle className="text-lg">{wallet.name}</CardTitle>
                {isActive && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </div>
              <div className="flex items-center space-x-2">
                <p className="text-sm font-mono text-gray-600 dark:text-gray-400">
                  {formatAddress(wallet.address)}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => navigator.clipboard.writeText(wallet.address)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            {getSecurityBadge(wallet)}
            <div className="text-right">
              <div className="font-semibold text-lg">
                {formatBalance(wallet.balance)} SOL
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                ${(wallet.balance * 150).toFixed(2)} {/* Mock price */}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <Button
            onClick={onSelect}
            disabled={isActive}
            variant={isActive ? "secondary" : "default"}
            className="flex-1 mr-2"
          >
            {isActive ? 'Active' : 'Select'}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Balance
              </DropdownMenuItem>
              {wallet.type === 'imported' && (
                <>
                  <DropdownMenuItem onClick={onViewKey}>
                    <Eye className="w-4 h-4 mr-2" />
                    View Private Key
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onExport}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Wallet
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDisconnect} className="text-red-600 dark:text-red-400">
                Disconnect
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {wallet.lastConnected && (
          <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Last connected: {new Date(wallet.lastConnected).toLocaleString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface ImportWalletDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (name: string, privateKey: string, password?: string) => Promise<void>;
}

function ImportWalletDialog({ isOpen, onClose, onImport }: ImportWalletDialogProps) {
  const [name, setName] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Wallet name is required');
      return;
    }

    if (!privateKey.trim()) {
      setError('Private key is required');
      return;
    }

    if (usePassword) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters');
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setIsLoading(true);
    try {
      await onImport(name.trim(), privateKey.trim(), usePassword ? password : undefined);
      handleClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to import wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setName('');
      setPrivateKey('');
      setPassword('');
      setConfirmPassword('');
      setUsePassword(false);
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import Wallet</DialogTitle>
          <DialogDescription>
            Import an existing wallet using its private key. Your key will be encrypted and stored securely.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="wallet-name">Wallet Name</Label>
            <Input
              id="wallet-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Imported Wallet"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="private-key">Private Key</Label>
            <Input
              id="private-key"
              type="password"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder="Enter your private key"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="use-password"
                checked={usePassword}
                onChange={(e) => setUsePassword(e.target.checked)}
                disabled={isLoading}
              />
              <Label htmlFor="use-password">Protect with password</Label>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Optional: Add password protection for enhanced security
            </p>
          </div>

          {usePassword && (
            <>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (min 8 characters)"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  disabled={isLoading}
                />
              </div>
            </>
          )}

          <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? 'Importing...' : 'Import Wallet'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MultiWalletManager() {
  const {
    wallets,
    switchWallet,
    disconnectWallet,
    importWallet,
    exportWallet,
    showPrivateKey,
    getWalletBalance,
    refreshAllBalances,
  } = useWalletContext();

  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isViewKeyDialogOpen, setIsViewKeyDialogOpen] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletInfo | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<string[]>([]);

  const handleSelectWallet = (walletId: string) => {
    switchWallet(walletId);
  };

  const handleDisconnectWallet = async (walletId: string) => {
    await disconnectWallet(walletId);
  };

  const handleRefreshWallet = async (walletId: string) => {
    setIsRefreshing(prev => [...prev, walletId]);
    try {
      await getWalletBalance(walletId);
    } finally {
      setIsRefreshing(prev => prev.filter(id => id !== walletId));
    }
  };

  const handleImportWallet = async (name: string, privateKey: string, password?: string) => {
    await importWallet({ name, privateKey, password });
    setIsImportDialogOpen(false);
  };

  const handleExportWallet = (wallet: WalletInfo) => {
    // TODO: Implement export dialog
    console.log('Export wallet:', wallet);
  };

  const handleViewPrivateKey = async (wallet: WalletInfo) => {
    setSelectedWallet(wallet);
    setIsViewKeyDialogOpen(true);
  };

  const handleShowPrivateKey = async (password: string) => {
    if (!selectedWallet) return;

    try {
      const privateKey = await showPrivateKey(selectedWallet.id, password);
      if (privateKey) {
        alert(`Private Key (save this securely):\n\n${privateKey}\n\nThis will only be shown once for security.`);
        setIsViewKeyDialogOpen(false);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to show private key');
    }
  };

  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  const totalValueUSD = totalBalance * 150; // Mock SOL price

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Wallet Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your connected wallets and portfolio
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => refreshAllBalances()}
            disabled={isRefreshing.length > 0}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing.length > 0 ? 'animate-spin' : ''}`} />
            Refresh All
          </Button>
          <Button onClick={() => setIsImportDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Import Wallet
          </Button>
        </div>
      </div>

      {/* Portfolio Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="w-5 h-5" />
            <span>Portfolio Overview</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total SOL</p>
              <p className="text-2xl font-bold">{totalBalance.toFixed(4)} SOL</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Value (USD)</p>
              <p className="text-2xl font-bold">${totalValueUSD.toFixed(2)}</p>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              {wallets.length} wallet{wallets.length !== 1 ? 's' : ''} connected
            </span>
            <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
              <ExternalLink className="w-4 h-4 mr-1" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Wallet List */}
      <ScrollArea className="h-[600px]">
        <div className="grid gap-4">
          {wallets.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              isActive={false} // TODO: Determine active wallet state
              onSelect={() => handleSelectWallet(wallet.id)}
              onDisconnect={() => handleDisconnectWallet(wallet.id)}
              onRefresh={() => handleRefreshWallet(wallet.id)}
              onExport={() => handleExportWallet(wallet)}
              onViewKey={() => handleViewPrivateKey(wallet)}
            />
          ))}

          {wallets.length === 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No Wallets Connected
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Connect or import wallets to start managing your portfolio
                </p>
                <Button onClick={() => setIsImportDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Import Your First Wallet
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>

      {/* Import Wallet Dialog */}
      <ImportWalletDialog
        isOpen={isImportDialogOpen}
        onClose={() => setIsImportDialogOpen(false)}
        onImport={handleImportWallet}
      />

      {/* View Private Key Dialog */}
      <PrivateKeyViewDialog
        isOpen={isViewKeyDialogOpen}
        onClose={() => setIsViewKeyDialogOpen(false)}
        wallet={selectedWallet}
        onShowKey={async (password: string) => {
          if (!selectedWallet) throw new Error('No wallet selected');
          return showPrivateKey(selectedWallet.id, password);
        }}
      />
    </div>
  );
}