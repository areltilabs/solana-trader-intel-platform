/**
 * Real-time token scanner service for Solana launchpads
 * Monitors Pump.fun, Raydium, Orca, Meteora, and other launchpads for new tokens
 */

import { TokenInfo, TokenDiscovery, LaunchpadInfo, TokenLifecycleInfo, TokenMetrics } from '@/types/token.types';

// Launchpad configurations
const LAUNCHPAD_CONFIGS: LaunchpadInfo[] = [
  {
    id: 'pump-fun',
    name: 'Pump.fun',
    type: 'pump-fun',
    website: 'https://pump.fun',
    isActive: true,
    minLiquidity: 1000,
    supportedTokens: ['SOL'],
  },
  {
    id: 'raydium',
    name: 'Raydium',
    type: 'raydium',
    website: 'https://raydium.io',
    isActive: true,
    minLiquidity: 5000,
    supportedTokens: ['SOL', 'USDC'],
  },
  {
    id: 'orca',
    name: 'Orca',
    type: 'orca',
    website: 'https://orca.so',
    isActive: true,
    minLiquidity: 10000,
    supportedTokens: ['SOL', 'USDC', 'SOL-USDC LP'],
  },
  {
    id: 'meteora',
    name: 'Meteora',
    type: 'meteora',
    website: 'https://meteora.ag',
    isActive: true,
    minLiquidity: 5000,
    supportedTokens: ['SOL', 'USDC'],
  },
];

export class TokenScanner {
  private isRunning = false;
  private scanInterval = 30000; // 30 seconds
  private maxTokensPerScan = 100;
  private discoveredTokens = new Map<string, TokenDiscovery>();
  private subscribers: ((token: TokenDiscovery) => void)[] = [];
  private errorSubscribers: ((error: Error) => void)[] = [];

  constructor() {
    this.initializeWebSocketConnections();
  }

  /**
   * Start the token scanner
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Token scanner is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting token scanner...');

    try {
      await this.performInitialScan();
      this.startPeriodicScanning();
      console.log('Token scanner started successfully');
    } catch (error) {
      this.isRunning = false;
      console.error('Failed to start token scanner:', error);
      throw error;
    }
  }

  /**
   * Stop the token scanner
   */
  public stop(): void {
    this.isRunning = false;
    console.log('Token scanner stopped');
  }

  /**
   * Subscribe to new token discoveries
   */
  public onTokenDiscovered(callback: (token: TokenDiscovery) => void): void {
    this.subscribers.push(callback);
  }

  /**
   * Subscribe to scanner errors
   */
  public onError(callback: (error: Error) => void): void {
    this.errorSubscribers.push(callback);
  }

  /**
   * Get all discovered tokens
   */
  public getDiscoveredTokens(): TokenDiscovery[] {
    return Array.from(this.discoveredTokens.values());
  }

  /**
   * Get tokens by launchpad
   */
  public getTokensByLaunchpad(launchpadId: string): TokenDiscovery[] {
    return this.getDiscoveredTokens().filter(
      token => token.source.id === launchpadId
    );
  }

  /**
   * Search tokens by name, symbol, or address
   */
  public searchTokens(query: string): TokenDiscovery[] {
    const lowerQuery = query.toLowerCase();
    return this.getDiscoveredTokens().filter(token =>
      token.token.name.toLowerCase().includes(lowerQuery) ||
      token.token.symbol.toLowerCase().includes(lowerQuery) ||
      token.token.mint.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Perform initial scan of all launchpads
   */
  private async performInitialScan(): Promise<void> {
    console.log('Performing initial scan of all launchpads...');

    const scanPromises = LAUNCHPAD_CONFIGS.filter(config => config.isActive)
      .map(config => this.scanLaunchpad(config));

    try {
      const results = await Promise.allSettled(scanPromises);
      let totalFound = 0;

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          totalFound += result.value;
        } else {
          console.error(`Failed to scan ${LAUNCHPAD_CONFIGS[index].name}:`, result.reason);
        }
      });

      console.log(`Initial scan completed. Found ${totalFound} new tokens`);
    } catch (error) {
      console.error('Initial scan failed:', error);
      throw error;
    }
  }

  /**
   * Start periodic scanning
   */
  private startPeriodicScanning(): void {
    setInterval(() => {
      if (this.isRunning) {
        this.performPeriodicScan();
      }
    }, this.scanInterval);
  }

  /**
   * Perform periodic scan for new tokens
   */
  private async performPeriodicScan(): Promise<void> {
    try {
      for (const config of LAUNCHPAD_CONFIGS) {
        if (config.isActive) {
          await this.scanLaunchpad(config);
        }
      }
    } catch (error) {
      console.error('Periodic scan failed:', error);
      this.notifyError(error as Error);
    }
  }

  /**
   * Scan a specific launchpad for new tokens
   */
  private async scanLaunchpad(config: LaunchpadInfo): Promise<number> {
    try {
      switch (config.type) {
        case 'pump-fun':
          return await this.scanPumpFun(config);
        case 'raydium':
          return await this.scanRaydium(config);
        case 'orca':
          return await this.scanOrca(config);
        case 'meteora':
          return await this.scanMeteora(config);
        default:
          console.warn(`Unsupported launchpad type: ${config.type}`);
          return 0;
      }
    } catch (error) {
      console.error(`Failed to scan ${config.name}:`, error);
      return 0;
    }
  }

  /**
   * Scan Pump.fun for new tokens
   */
  private async scanPumpFun(config: LaunchpadInfo): Promise<number> {
    try {
      // Use Helius API or direct blockchain queries
      const response = await fetch(`${process.env.NEXT_PUBLIC_HELIUS_RPC}/v0/token-lists/pump-fun`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.HELIUS_API_KEY}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Pump.fun API error: ${response.statusText}`);
      }

      const data = await response.json();
      const newTokens = await this.processNewTokens(data.tokens, config);

      return newTokens;
    } catch (error) {
      console.error('Pump.fun scan failed:', error);
      throw error;
    }
  }

  /**
   * Scan Raydium for new tokens
   */
  private async scanRaydium(config: LaunchpadInfo): Promise<number> {
    try {
      // Raydium API endpoint for new pools
      const response = await fetch('https://api.raydium.io/v2/sdk/token/newList', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`Raydium API error: ${response.statusText}`);
      }

      const data = await response.json();
      const newTokens = await this.processNewTokens(data.tokens || [], config);

      return newTokens;
    } catch (error) {
      console.error('Raydium scan failed:', error);
      throw error;
    }
  }

  /**
   * Scan Orca for new tokens
   */
  private async scanOrca(config: LaunchpadInfo): Promise<number> {
    try {
      // Orca API endpoint for new pools
      const response = await fetch('https://api.orca.so/v1/whirlpool/list', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`Orca API error: ${response.statusText}`);
      }

      const data = await response.json();
      const newTokens = await this.processNewTokens(data.whirlpools || [], config);

      return newTokens;
    } catch (error) {
      console.error('Orca scan failed:', error);
      throw error;
    }
  }

  /**
   * Scan Meteora for new tokens
   */
  private async scanMeteora(config: LaunchpadInfo): Promise<number> {
    try {
      // Meteora API endpoint for new pools
      const response = await fetch('https://dlmm-api.meteora.ag/pair/all', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`Meteora API error: ${response.statusText}`);
      }

      const data = await response.json();
      const newTokens = await this.processNewTokens(data.pairs || [], config);

      return newTokens;
    } catch (error) {
      console.error('Meteora scan failed:', error);
      throw error;
    }
  }

  /**
   * Process new tokens from launchpad data
   */
  private async processNewTokens(rawTokens: any[], config: LaunchpadInfo): Promise<number> {
    let processedCount = 0;

    for (const rawToken of rawTokens.slice(0, this.maxTokensPerScan)) {
      try {
        const tokenDiscovery = await this.createTokenDiscovery(rawToken, config);

        if (tokenDiscovery && !this.discoveredTokens.has(tokenDiscovery.token.mint)) {
          this.discoveredTokens.set(tokenDiscovery.token.mint, tokenDiscovery);
          this.notifySubscribers(tokenDiscovery);
          processedCount++;
        }
      } catch (error) {
        console.error(`Failed to process token:`, error);
      }
    }

    return processedCount;
  }

  /**
   * Create TokenDiscovery from raw launchpad data
   */
  private async createTokenDiscovery(rawToken: any, config: LaunchpadInfo): Promise<TokenDiscovery | null> {
    try {
      // Extract basic token information
      const tokenInfo: TokenInfo = {
        mint: rawToken.address || rawToken.mint,
        name: rawToken.name || rawToken.tokenName || 'Unknown Token',
        symbol: rawToken.symbol || rawToken.tokenSymbol || 'UNK',
        decimals: rawToken.decimals || 9,
        logoURI: rawToken.logoURI || rawToken.icon,
        description: rawToken.description,
        website: rawToken.website,
        twitter: rawToken.twitter,
        telegram: rawToken.telegram,
        discord: rawToken.discord,
        creators: this.extractCreators(rawToken),
        createdAt: new Date(rawToken.created || Date.now()),
        updatedAt: new Date(),
      };

      // Create basic metrics
      const metrics: TokenMetrics = {
        mint: tokenInfo.mint,
        price: rawToken.price || 0,
        priceChange1h: 0,
        priceChange4h: 0,
        priceChange24h: 0,
        volume1h: 0,
        volume4h: 0,
        volume24h: 0,
        marketCap: 0,
        fullyDilutedValuation: 0,
        circulatingSupply: rawToken.supply || 0,
        totalSupply: rawToken.totalSupply || 0,
        liquidity: this.createInitialLiquidity(rawToken),
        holders: {
          total: 0,
          unique: 0,
          topHolders: [],
          concentration: 100, // Initial state: 100% concentration
          smartWallets: 0,
          smartWalletBalance: 0,
        },
        lastUpdated: new Date(),
      };

      // Create lifecycle info
      const lifecycle: TokenLifecycleInfo = {
        current: 'launched',
        stage: 1,
        totalStages: 4,
        progress: 25,
        historicalStages: [
          {
            stage: 'launched',
            timestamp: new Date(),
            details: `Token launched on ${config.name}`,
            blockHeight: rawToken.blockHeight,
          },
        ],
      };

      // Create basic security assessment
      const security = {
        score: 50, // Neutral score initially
        risk: 'MEDIUM' as const,
        flags: [],
        audit: {
          audited: false,
          auditor: '',
          auditDate: new Date(),
          score: 0,
          issues: [],
        },
        contractVerification: {
          verified: false,
          sourceCode: false,
          verifier: '',
        },
        liquidityLock: {
          locked: false,
          lockerAddress: '',
          amount: 0,
          duration: 0,
          locker: '',
        },
      };

      // Create initial social signals
      const socials = {
        twitter: {
          mentions: 0,
          followers: 0,
          tweets24h: 0,
          sentiment: 0,
          topMentions: [],
          trending: false,
          hashtags: [],
        },
        reddit: {
          mentions: 0,
          upvotes: 0,
          comments: 0,
          sentiment: 0,
          subreddits: [],
        },
        telegram: {
          members: 0,
          messages24h: 0,
          activeUsers: 0,
          sentiment: 0,
        },
        discord: {
          members: 0,
          onlineMembers: 0,
          messages24h: 0,
          channels: [],
        },
        overallSentiment: 0,
        mentions24h: 0,
        sentimentScore: 0,
        kolsFollowing: [],
      };

      // Create initial Zer0 score
      const zer0Score = {
        overall: 50,
        confidence: 'LOW' as const,
        factors: [
          {
            name: 'New Token',
            value: 50,
            weight: 0.2,
            impact: 'NEUTRAL' as const,
            description: 'Recently launched token with limited history',
          },
        ],
        opportunityScore: 50,
        riskScore: 50,
        recommendation: 'Monitor for initial trading patterns and social signals',
        lastUpdated: new Date(),
      };

      return {
        id: `${config.id}_${tokenInfo.mint}`,
        token: tokenInfo,
        metrics,
        security,
        socials,
        technicals: {
          rsi: 50,
          movingAverages: {
            sma5: metrics.price,
            sma10: metrics.price,
            sma20: metrics.price,
            sma50: metrics.price,
            ema5: metrics.price,
            ema10: metrics.price,
            ema20: metrics.price,
            ema50: metrics.price,
          },
          bollingerBands: {
            upper: metrics.price * 1.02,
            middle: metrics.price,
            lower: metrics.price * 0.98,
            width: 2,
          },
          macd: {
            macd: 0,
            signal: 0,
            histogram: 0,
          },
          volumeProfile: {
            buyVolume: 0,
            sellVolume: 0,
            totalVolume: 0,
            buySellRatio: 1,
            largeOrders: [],
          },
          support: [],
          resistance: [],
        },
        zer0Score,
        lifecycle,
        discoveredAt: new Date(),
        source: config,
        tags: this.extractTags(rawToken, config),
        alerts: [],
      };
    } catch (error) {
      console.error('Failed to create token discovery:', error);
      return null;
    }
  }

  /**
   * Extract creators from raw token data
   */
  private extractCreators(rawToken: any): TokenInfo['creators'] {
    if (!rawToken.creators) {
      return [];
    }

    return rawToken.creators.map((creator: any) => ({
      address: creator.address || creator.creator,
      share: creator.share || 0,
      verified: creator.verified || false,
    }));
  }

  /**
   * Create initial liquidity information
   */
  private createInitialLiquidity(rawToken: any): TokenMetrics['liquidity'] {
    return {
      total: rawToken.liquidity || 0,
      solReserve: rawToken.solReserve || 0,
      tokenReserve: rawToken.tokenReserve || 0,
      pools: rawToken.pools || [],
      health: rawToken.liquidity ? Math.min(100, (rawToken.liquidity / 1000) * 100) : 0,
      isLocked: rawToken.liquidityLocked || false,
      lockDuration: rawToken.lockDuration,
    };
  }

  /**
   * Extract tags from raw token data
   */
  private extractTags(rawToken: any, config: LaunchpadInfo): string[] {
    const tags = [config.type];

    if (rawToken.tags) {
      tags.push(...rawToken.tags);
    }

    if (rawToken.liquidity && rawToken.liquidity > 100000) {
      tags.push('high-liquidity');
    }

    if (rawToken.verified || rawToken.audited) {
      tags.push('verified');
    }

    return tags;
  }

  /**
   * Initialize WebSocket connections for real-time updates
   */
  private initializeWebSocketConnections(): void {
    // TODO: Implement WebSocket connections for real-time updates
    console.log('WebSocket connections initialized');
  }

  /**
   * Notify subscribers of new token discovery
   */
  private notifySubscribers(token: TokenDiscovery): void {
    this.subscribers.forEach(callback => {
      try {
        callback(token);
      } catch (error) {
        console.error('Error notifying subscriber:', error);
      }
    });
  }

  /**
   * Notify subscribers of errors
   */
  private notifyError(error: Error): void {
    this.errorSubscribers.forEach(callback => {
      try {
        callback(error);
      } catch (err) {
        console.error('Error notifying error subscriber:', err);
      }
    });
  }
}

// Singleton instance
export const tokenScanner = new TokenScanner();