'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Rocket,
  TrendingUp,
  Clock,
  Search,
  Filter,
  Zap,
  Shield,
  AlertTriangle,
  Activity,
  RefreshCw,
  ChevronRight,
  Star,
  Eye,
  Twitter,
  Globe,
} from 'lucide-react';

// Import services and types
import { TokenDiscovery, TokenMetrics, TokenLifecycleInfo, Zer0Score } from '@/types/token.types';

export default function TokenDiscoveryPage() {
  const [discoveredTokens, setDiscoveredTokens] = useState<TokenDiscovery[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLaunchpad, setSelectedLaunchpad] = useState('all');
  const [sortBy, setSortBy] = useState('discoveredAt');
  const [filterRisk, setFilterRisk] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedToken, setSelectedToken] = useState<TokenDiscovery | null>(null);
  const [realTimeUpdates, setRealTimeUpdates] = useState(new Map());

  // Initialize services
  useEffect(() => {
    initializeServices();
    return () => {
      // Cleanup services
    };
  }, []);

  const initializeServices = async () => {
    try {
      setLoading(true);

      // Start all services
      // await tokenScanner.start();
      // await twitterMonitor.start();
      // await realTimeMetricsTracker.start();
      // await tokenLifecycleMonitor.start();

      // Load initial data
      await loadDiscoveredTokens();

      // Set up real-time listeners
      setupRealTimeListeners();

      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize services:', error);
      setLoading(false);
    }
  };

  const loadDiscoveredTokens = async () => {
    // Mock data - in production, load from API
    const mockTokens: TokenDiscovery[] = [
      {
        id: 'pump-fun_123',
        token: {
          mint: '12345678901234567890123456789012345678901234567890',
          name: 'TestToken',
          symbol: 'TEST',
          decimals: 9,
          logoURI: '/token-icons/test.png',
          description: 'A test token for demonstration',
          website: 'https://testtoken.com',
          twitter: '@testtoken',
          telegram: 'testtoken',
          creators: [],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          updatedAt: new Date(),
        },
        metrics: {
          mint: '12345678901234567890123456789012345678901234567890',
          price: 0.0001,
          priceChange1h: 15.5,
          priceChange4h: 45.2,
          priceChange24h: 120.8,
          volume1h: 50000,
          volume4h: 180000,
          volume24h: 850000,
          marketCap: 125000,
          fullyDilutedValuation: 1000000,
          circulatingSupply: 5000000000,
          totalSupply: 10000000000,
          liquidity: {
            total: 75000,
            solReserve: 50,
            tokenReserve: 500000000,
            pools: [],
            health: 85,
            isLocked: false,
          },
          holders: {
            total: 245,
            unique: 198,
            topHolders: [],
            concentration: 35.2,
            smartWallets: 12,
            smartWalletBalance: 2500000000,
          },
          lastUpdated: new Date(),
        },
        security: {
          score: 78,
          risk: 'MEDIUM',
          flags: [],
          audit: {
            audited: false,
            auditor: '',
            auditDate: new Date(),
            score: 0,
            issues: [],
          },
          contractVerification: {
            verified: true,
            sourceCode: true,
            verifier: 'Solscan',
          },
          liquidityLock: {
            locked: false,
            lockerAddress: '',
            amount: 0,
            duration: 0,
            locker: '',
          },
        },
        socials: {
          twitter: {
            mentions: 145,
            followers: 5230,
            tweets24h: 23,
            sentiment: 0.65,
            topMentions: [],
            trending: true,
            hashtags: ['#testtoken', '#memecoin'],
          },
          reddit: {
            mentions: 28,
            upvotes: 342,
            comments: 87,
            sentiment: 0.45,
            subreddits: [],
          },
          telegram: {
            members: 1200,
            messages24h: 145,
            activeUsers: 380,
            sentiment: 0.72,
          },
          discord: {
            members: 2100,
            onlineMembers: 650,
            messages24h: 210,
            channels: [],
          },
          overallSentiment: 0.62,
          mentions24h: 196,
          sentimentScore: 0.62,
          kolsFollowing: ['@CryptoExpert', '@MemecoinGuru'],
        },
        technicals: {
          rsi: 72,
          movingAverages: {
            sma5: 0.000095,
            sma10: 0.000087,
            sma20: 0.000078,
            sma50: 0.000065,
            ema5: 0.000098,
            ema10: 0.000089,
            ema20: 0.000081,
            ema50: 0.000068,
          },
          bollingerBands: {
            upper: 0.000115,
            middle: 0.0001,
            lower: 0.000085,
            width: 15,
          },
          macd: {
            macd: 0.000005,
            signal: 0.000003,
            histogram: 0.000002,
          },
          volumeProfile: {
            buyVolume: 550000,
            sellVolume: 300000,
            totalVolume: 850000,
            buySellRatio: 1.83,
            largeOrders: [],
          },
          support: [0.000085],
          resistance: [0.000115],
        },
        zer0Score: {
          overall: 85,
          confidence: 'MEDIUM',
          factors: [
            {
              name: 'Volume Surge',
              value: 90,
              weight: 0.25,
              impact: 'POSITIVE',
              description: 'Trading volume increased 3x in last hour',
            },
            {
              name: 'Smart Money Interest',
              value: 75,
              weight: 0.20,
              impact: 'POSITIVE',
              description: '12 smart wallets accumulated tokens',
            },
            {
              name: 'Social Momentum',
              value: 80,
              weight: 0.15,
              impact: 'POSITIVE',
              description: 'Strong social media presence and sentiment',
            },
          ],
          opportunityScore: 92,
          riskScore: 38,
          recommendation: 'STRONG BUY - High momentum with growing social interest',
          lastUpdated: new Date(),
        },
        lifecycle: {
          current: 'bonded',
          stage: 2,
          totalStages: 4,
          progress: 65,
          estimatedCompletion: new Date(Date.now() + 4 * 60 * 60 * 1000),
          historicalStages: [
            {
              stage: 'launched',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
              details: 'Token launched on Pump.fun',
            },
            {
              stage: 'bonded',
              timestamp: new Date(Date.now() - 30 * 60 * 1000),
              details: 'Reached bonding curve threshold',
            },
          ],
        },
        discoveredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        source: {
          id: 'pump-fun',
          name: 'Pump.fun',
          type: 'pump-fun',
          website: 'https://pump.fun',
          isActive: true,
          minLiquidity: 1000,
          supportedTokens: ['SOL'],
        },
        tags: ['pump-fun', 'bonded', 'trending', 'high-volume'],
        alerts: [],
      },
    ];

    setDiscoveredTokens(mockTokens);
  };

  const setupRealTimeListeners = () => {
    // Set up real-time update listeners
    console.log('Setting up real-time listeners');
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // await refreshTokenData();
      await loadDiscoveredTokens();
    } catch (error) {
      console.error('Failed to refresh tokens:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredTokens = discoveredTokens
    .filter(token => {
      const matchesSearch = searchTerm === '' ||
        token.token.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.token.symbol.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesLaunchpad = selectedLaunchpad === 'all' || token.source.id === selectedLaunchpad;

      const matchesRisk = filterRisk === 'all' || token.security.risk.toLowerCase() === filterRisk;

      return matchesSearch && matchesLaunchpad && matchesRisk;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'discoveredAt':
          return b.discoveredAt.getTime() - a.discoveredAt.getTime();
        case 'zer0Score':
          return b.zer0Score.overall - a.zer0Score.overall;
        case 'volume24h':
          return b.metrics.volume24h - a.metrics.volume24h;
        case 'priceChange24h':
          return b.metrics.priceChange24h - a.metrics.priceChange24h;
        default:
          return 0;
      }
    });

  const formatNumber = (num: number, decimals = 2) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(decimals)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(decimals)}K`;
    }
    return num.toFixed(decimals);
  };

  const formatPrice = (price: number) => {
    if (price < 0.001) {
      return `$${price.toFixed(6)}`;
    } else if (price < 0.01) {
      return `$${price.toFixed(4)}`;
    }
    return `$${price.toFixed(6)}`;
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getLifecycleColor = (progress: number) => {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    if (progress >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-purple-600" />
          <span className="ml-3 text-lg">Initializing token discovery services...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Token Discovery
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Real-time memecoin discovery and intelligence across Solana launchpads
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
            {discoveredTokens.length} tokens discovered
          </Badge>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tokens Discovered</CardTitle>
            <Rocket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{discoveredTokens.length}</div>
            <p className="text-xs text-muted-foreground">
              +{discoveredTokens.filter(t => Date.now() - t.discoveredAt.getTime() < 60 * 60 * 1000).length} in last hour
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Volume</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${formatNumber(discoveredTokens.reduce((sum, token) => sum + token.metrics.volume24h, 0))}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all discovered tokens
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Zer0 Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {discoveredTokens.length > 0
                ? Math.round(discoveredTokens.reduce((sum, token) => sum + token.zer0Score.overall, 0) / discoveredTokens.length)
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Average intelligence score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trending Tokens</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {discoveredTokens.filter(token => token.socials.twitter.trending).length}
            </div>
            <p className="text-xs text-muted-foreground">
              With social momentum
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Token List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="w-5 h-5" />
                <span>Discovered Tokens</span>
              </CardTitle>
              <CardDescription>
                Real-time token discovery from multiple launchpads
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex-1 min-w-48">
                  <Input
                    placeholder="Search tokens..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Select value={selectedLaunchpad} onValueChange={setSelectedLaunchpad}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Launchpads" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Launchpads</SelectItem>
                    <SelectItem value="pump-fun">Pump.fun</SelectItem>
                    <SelectItem value="raydium">Raydium</SelectItem>
                    <SelectItem value="orca">Orca</SelectItem>
                    <SelectItem value="meteora">Meteora</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discoveredAt">Recently Discovered</SelectItem>
                    <SelectItem value="zer0Score">Zer0 Score</SelectItem>
                    <SelectItem value="volume24h">24h Volume</SelectItem>
                    <SelectItem value="priceChange24h">24h Price Change</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterRisk} onValueChange={setFilterRisk}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Risk Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk Levels</SelectItem>
                    <SelectItem value="low">Low Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                    <SelectItem value="critical">Critical Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Token List */}
              <ScrollArea className="h-[600px]">
                <div className="space-y-3">
                  {filteredTokens.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No tokens found matching your criteria
                    </div>
                  ) : (
                    filteredTokens.map((token) => (
                      <Card
                        key={token.id}
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedToken(token)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                {token.token.logoURI ? (
                                  <img src={token.token.logoURI} alt={token.token.symbol} className="w-8 h-8 rounded-full" />
                                ) : (
                                  <span className="text-white font-bold text-sm">
                                    {token.token.symbol.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h3 className="font-semibold">{token.token.name}</h3>
                                  <Badge variant="secondary">{token.token.symbol}</Badge>
                                  <Badge className={getRiskColor(token.security.risk)}>
                                    {token.security.risk}
                                  </Badge>
                                </div>
                                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                                  <span>{token.source.name}</span>
                                  <span className="flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    {Math.floor((Date.now() - token.discoveredAt.getTime()) / (60 * 1000))}m ago
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">{formatPrice(token.metrics.price)}</div>
                              <div className={`text-sm ${token.metrics.priceChange24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {token.metrics.priceChange24h >= 0 ? '+' : ''}{token.metrics.priceChange24h.toFixed(2)}%
                              </div>
                              <div className="flex items-center space-x-1 mt-1">
                                <Zap className="w-3 h-3 text-purple-600" />
                                <span className="text-sm font-medium text-purple-600">{token.zer0Score.overall}</span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Stats */}
                          <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
                            <div>
                              <span className="text-gray-500">Volume 24h</span>
                              <p className="font-medium">${formatNumber(token.metrics.volume24h)}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Market Cap</span>
                              <p className="font-medium">${formatNumber(token.metrics.marketCap)}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Holders</span>
                              <p className="font-medium">{token.metrics.holders.total}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Lifecycle</span>
                              <div className="flex items-center space-x-1">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${getLifecycleColor(token.lifecycle.progress)}`}
                                    style={{ width: `${token.lifecycle.progress}%` }}
                                  />
                                </div>
                                <span className="text-xs">{token.lifecycle.progress}%</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Token Details */}
        <div className="lg:col-span-1">
          {selectedToken ? (
            <TokenDetailPanel token={selectedToken} />
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <Eye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Select a Token
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Click on a token from the list to view detailed information
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

interface TokenDetailPanelProps {
  token: TokenDiscovery;
}

function TokenDetailPanel({ token }: TokenDetailPanelProps) {
  const formatNumber = (num: number, decimals = 2) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(decimals)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(decimals)}K`;
    }
    return num.toFixed(decimals);
  };

  return (
    <div className="space-y-4">
      {/* Token Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              {token.token.logoURI ? (
                <img src={token.token.logoURI} alt={token.token.symbol} className="w-14 h-14 rounded-full" />
              ) : (
                <span className="text-white font-bold text-xl">
                  {token.token.symbol.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{token.token.name}</h2>
              <p className="text-gray-600 dark:text-gray-400">{token.token.symbol}</p>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="outline">{token.source.name}</Badge>
                <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                  Score: {token.zer0Score.overall}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Current Price</span>
              <p className="text-xl font-bold">
                ${token.metrics.price < 0.001 ? token.metrics.price.toFixed(6) : token.metrics.price.toFixed(4)}
              </p>
              <p className={`text-sm ${token.metrics.priceChange24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {token.metrics.priceChange24h >= 0 ? '+' : ''}{token.metrics.priceChange24h.toFixed(2)}% (24h)
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Market Cap</span>
              <p className="text-xl font-bold">${formatNumber(token.metrics.marketCap)}</p>
              <p className="text-sm text-gray-500">FDV: ${formatNumber(token.metrics.fullyDilutedValuation)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Zer0 Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Star className="w-5 h-5" />
            <span>Zer0 Intelligence Score</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Overall Score</span>
              <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                {token.zer0Score.overall}/100
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Opportunity</span>
              <Badge variant="outline" className="text-green-600">
                {token.zer0Score.opportunityScore}/100
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Risk</span>
              <Badge variant="outline" className="text-red-600">
                {token.zer0Score.riskScore}/100
              </Badge>
            </div>
            <div className="pt-2 border-t">
              <p className="text-sm font-medium mb-1">Recommendation</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {token.zer0Score.recommendation}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lifecycle */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Lifecycle</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Current Stage</span>
              <Badge variant="outline">{token.lifecycle.current}</Badge>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-gray-500">{token.lifecycle.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  style={{ width: `${token.lifecycle.progress}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {token.token.website && (
              <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                <a href={token.token.website} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-4 h-4 mr-2" />
                  Website
                </a>
              </Button>
            )}
            {token.token.twitter && (
              <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                <a href={`https://twitter.com/${token.token.twitter.replace('@', '')}`} target="_blank" rel="noopener noreferrer">
                  <Twitter className="w-4 h-4 mr-2" />
                  Twitter
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" className="w-full justify-start" asChild>
              <a href={`https://solscan.io/token/${token.token.mint}`} target="_blank" rel="noopener noreferrer">
                <Shield className="w-4 h-4 mr-2" />
                Solscan
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}