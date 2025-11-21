'use client';

import React from 'react';
import { SolanaWalletAdapterProvider } from '@/components/wallet/WalletAdapterProvider';
import { WalletProvider } from '@/contexts/WalletProvider';
import { WalletConnectButton } from '@/components/wallet/WalletConnectButton';
import { MultiWalletManager } from '@/components/wallet/MultiWalletManager';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Wallet,
  Shield,
  TrendingUp,
  Activity,
  AlertCircle,
  Info,
  Lock,
  Eye
} from 'lucide-react';

export default function WalletPage() {
  return (
    <SolanaWalletAdapterProvider>
      <WalletProvider>
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Wallet Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage your Solana wallets with advanced security features
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-green-50 text-green-800 dark:bg-green-900 dark:text-green-200">
                <Shield className="w-3 h-3 mr-1" />
                Non-Custodial
              </Badge>
            </div>
          </div>

          {/* Security Notice */}
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Security First:</strong> This is a non-custodial platform. You maintain complete control over your private keys at all times. We never have access to your funds.
            </AlertDescription>
          </Alert>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Connected Wallets</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {/* TODO: Get actual count from wallet context */}
                  0
                </div>
                <p className="text-xs text-muted-foreground">
                  +0 from last session
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  0 SOL
                </div>
                <p className="text-xs text-muted-foreground">
                  $0.00 USD
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Security Score</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  A+
                </div>
                <p className="text-xs text-muted-foreground">
                  Excellent security
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Last Activity</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  Never
                </div>
                <p className="text-xs text-muted-foreground">
                  Connect a wallet to start
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs defaultValue="manage" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="manage">Manage</TabsTrigger>
              <TabsTrigger value="connect">Connect</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="manage" className="space-y-4">
              <MultiWalletManager />
            </TabsContent>

            <TabsContent value="connect" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Connect</CardTitle>
                  <CardDescription>
                    Connect your wallet to start trading and managing your portfolio
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <WalletConnectButton />

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Getting Started:</strong> If you don't have a Solana wallet, we recommend downloading Phantom or Solflare to get started.
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <h4 className="font-semibold mb-2">Phantom Wallet</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        The most popular wallet in the Solana ecosystem
                      </p>
                      <Button variant="outline" size="sm" asChild>
                        <a href="https://phantom.app" target="_blank" rel="noopener noreferrer">
                          Download
                        </a>
                      </Button>
                    </Card>

                    <Card className="p-4">
                      <h4 className="font-semibold mb-2">Solflare Wallet</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Secure and reliable wallet with advanced features
                      </p>
                      <Button variant="outline" size="sm" asChild>
                        <a href="https://solflare.com" target="_blank" rel="noopener noreferrer">
                          Download
                        </a>
                      </Button>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-4">
              <div className="grid gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Lock className="w-5 h-5" />
                      <span>Security Features</span>
                    </CardTitle>
                    <CardDescription>
                      Advanced security measures to protect your assets
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-start space-x-3">
                        <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold">Non-Custodial</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            You maintain full control of your private keys at all times
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <Eye className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold">One-Time Key Display</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Private keys are only shown once with auto-hide timer
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <Lock className="w-5 h-5 text-purple-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold">Encrypted Storage</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            All sensitive data is encrypted with military-grade encryption
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold">Hardware Wallet Support</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Connect Ledger and other hardware wallets for maximum security
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Security Best Practices</CardTitle>
                    <CardDescription>
                      Follow these guidelines to keep your assets safe
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start space-x-2">
                        <span className="text-green-600">•</span>
                        <span>Never share your private keys or recovery phrases with anyone</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-600">•</span>
                        <span>Store your recovery phrases offline in a secure location</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-600">•</span>
                        <span>Use hardware wallets for long-term storage of large amounts</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-600">•</span>
                        <span>Enable two-factor authentication wherever possible</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-600">•</span>
                        <span>Always verify transaction details before signing</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Wallet Settings</CardTitle>
                  <CardDescription>
                    Configure your wallet preferences and behavior
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Wallet settings will be available once you connect your first wallet.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </WalletProvider>
    </SolanaWalletAdapterProvider>
  );
}