'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, Copy, Shield, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { WalletInfo } from '@/types/wallet.types';

interface PrivateKeyViewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: WalletInfo | null;
  onShowKey: (password: string) => Promise<string>;
}

export function PrivateKeyViewDialog({ isOpen, onClose, wallet, onShowKey }: PrivateKeyViewDialogProps) {
  const [password, setPassword] = useState('');
  const [isShowing, setIsShowing] = useState(false);
  const [privateKey, setPrivateKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  // Countdown timer for auto-hide
  useEffect(() => {
    if (showKey && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && showKey) {
      handleClose();
    }
  }, [showKey, countdown]);

  const resetState = () => {
    setPassword('');
    setIsShowing(false);
    setPrivateKey(null);
    setError(null);
    setCountdown(60);
    setShowKey(false);
    setCopied(false);
  };

  const handleClose = () => {
    if (!isShowing) {
      resetState();
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet) return;

    setIsShowing(true);
    setError(null);

    try {
      const key = await onShowKey(password);
      setPrivateKey(key);
      setShowKey(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to show private key');
    } finally {
      setIsShowing(false);
    }
  };

  const handleCopyKey = async () => {
    if (privateKey) {
      await navigator.clipboard.writeText(privateKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!wallet) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>Secure Private Key Access</span>
          </DialogTitle>
          <DialogDescription>
            Access your private key securely. This will only be shown once for security purposes.
          </DialogDescription>
        </DialogHeader>

        {!showKey ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Security Warnings */}
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>⚠️ Security Warning:</strong> Never share your private key with anyone.
                  Anyone with access to your private key has full control of your wallet.
                </AlertDescription>
              </Alert>

              <Alert>
                <Eye className="h-4 w-4" />
                <AlertDescription>
                  This private key will only be displayed once for security. Make sure to save it in a secure location.
                </AlertDescription>
              </Alert>
            </div>

            {/* Wallet Info */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
                  <span className="text-white font-bold">
                    {wallet.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold">{wallet.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                    {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                  </p>
                </div>
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <Label htmlFor="password">Enter Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your wallet password"
                disabled={isShowing}
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                This password decrypts your stored private key
              </p>
            </div>

            {/* Error Display */}
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isShowing}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isShowing || !password.trim()} className="flex-1">
                {isShowing ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Decrypting...
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Show Private Key
                  </>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Success Header */}
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-green-600 dark:text-green-400">
                Private Key Decrypted Successfully
              </h3>
            </div>

            {/* Countdown Timer */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>Auto-hide in</span>
                </span>
                <Badge variant="secondary">{formatCountdown(countdown)}</Badge>
              </div>
              <Progress value={(60 - countdown) * (100 / 60)} className="h-2" />
            </div>

            {/* Private Key Display */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Private Key</Label>
              <div className="relative">
                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg font-mono text-sm break-all pr-24">
                  {showKey ? privateKey : '•'.repeat(64)}
                </div>
                <div className="absolute top-2 right-2 flex items-center space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyKey}
                    disabled={!showKey}
                  >
                    {copied ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Security Instructions */}
            <div className="space-y-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-200">
                🔐 Important Security Instructions
              </h4>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <li>• Save this private key in a secure, offline location</li>
                <li>• Never store it on cloud services or public computers</li>
                <li>• Consider using a hardware wallet for long-term storage</li>
                <li>• This key will not be shown again for 1 hour</li>
              </ul>
            </div>

            {/* Final Actions */}
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowKey(false)}
                className="flex-1"
              >
                <EyeOff className="w-4 h-4 mr-2" />
                Hide Key
              </Button>
              <Button onClick={handleClose} className="flex-1">
                <CheckCircle className="w-4 h-4 mr-2" />
                I've Saved It
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Higher-order component to use with MultiWalletManager
export function withPrivateKeyView(Component: React.ComponentType<any>) {
  return function WrappedComponent(props: any) {
    const [selectedWallet, setSelectedWallet] = useState<WalletInfo | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleViewPrivateKey = (wallet: WalletInfo) => {
      setSelectedWallet(wallet);
      setIsDialogOpen(true);
    };

    return (
      <>
        <Component
          {...props}
          onViewPrivateKey={handleViewPrivateKey}
        />
        <PrivateKeyViewDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          wallet={selectedWallet}
          onShowKey={props.showPrivateKey}
        />
      </>
    );
  };
}