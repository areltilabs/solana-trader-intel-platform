/**
 * Token metadata extraction pipeline
 * Extracts and analyzes token metadata, transaction history, deployment information, and social signals
 */

import { TokenInfo, TokenMetrics, TokenLifecycleInfo, TokenSecurity, SocialSignals } from '@/types/token.types';
import { Connection, PublicKey, ParsedTransactionWithMeta, ParsedAccountInfo } from '@solana/web3.js';

// API endpoints for different data sources
const API_ENDPOINTS = {
  birdeye: {
    token: 'https://public-api.birdeye.so/public/token',
    pairs: 'https://public-api.birdeye.so/public/dex/pairs',
    tokens: 'https://public-api.birdeye.so/public/tokens',
  },
  dexscreener: {
    pairs: 'https://api.dexscreener.com/latest/dex/pairs',
    token: 'https://api.dexscreener.com/latest/dex/tokens',
  },
  jupiter: {
    tokens: 'https://tokens.jup.ag/tokens',
    price: 'https://price.jup.ag/v4/price',
  },
};

export class TokenMetadataExtractor {
  private connection: Connection;
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Extract comprehensive token metadata
   */
  public async extractTokenMetadata(mintAddress: string): Promise<TokenInfo | null> {
    try {
      // Check cache first
      const cached = this.getFromCache(mintAddress);
      if (cached) {
        return cached;
      }

      // Extract from blockchain
      const blockchainData = await this.extractFromBlockchain(mintAddress);

      // Extract from external APIs
      const apiData = await this.extractFromAPIs(mintAddress);

      // Combine and enrich metadata
      const tokenInfo = this.enrichTokenMetadata(blockchainData, apiData);

      // Cache the result
      this.setCache(mintAddress, tokenInfo);

      return tokenInfo;
    } catch (error) {
      console.error(`Failed to extract metadata for token ${mintAddress}:`, error);
      return null;
    }
  }

  /**
   * Extract token metrics and market data
   */
  public async extractTokenMetrics(mintAddress: string): Promise<TokenMetrics | null> {
    try {
      const [birdeyeData, dexscreenerData, jupiterData] = await Promise.allSettled([
        this.fetchFromBirdeye(mintAddress),
        this.fetchFromDexscreener(mintAddress),
        this.fetchFromJupiter(mintAddress),
      ]);

      const metrics = this.processMetricsData(
        birdeyeData.status === 'fulfilled' ? birdeyeData.value : null,
        dexscreenerData.status === 'fulfilled' ? dexscreenerData.value : null,
        jupiterData.status === 'fulfilled' ? jupiterData.value : null
      );

      return metrics;
    } catch (error) {
      console.error(`Failed to extract metrics for token ${mintAddress}:`, error);
      return null;
    }
  }

  /**
   * Extract token lifecycle information
   */
  public async extractLifecycleInfo(mintAddress: string): Promise<TokenLifecycleInfo | null> {
    try {
      // Get transaction history
      const transactions = await this.getSignificantTransactions(mintAddress);

      // Analyze lifecycle stages
      const lifecycle = this.analyzeLifecycleStages(transactions);

      return lifecycle;
    } catch (error) {
      console.error(`Failed to extract lifecycle info for token ${mintAddress}:`, error);
      return null;
    }
  }

  /**
   * Extract security assessment
   */
  public async extractSecurityInfo(mintAddress: string): Promise<TokenSecurity | null> {
    try {
      const [contractInfo, liquidityInfo, holderInfo] = await Promise.allSettled([
        this.analyzeContract(mintAddress),
        this.analyzeLiquidityLock(mintAddress),
        this.analyzeHolders(mintAddress),
      ]);

      const security = this.processSecurityData(
        contractInfo.status === 'fulfilled' ? contractInfo.value : null,
        liquidityInfo.status === 'fulfilled' ? liquidityInfo.value : null,
        holderInfo.status === 'fulfilled' ? holderInfo.value : null
      );

      return security;
    } catch (error) {
      console.error(`Failed to extract security info for token ${mintAddress}:`, error);
      return null;
    }
  }

  /**
   * Extract social signals
   */
  public async extractSocialSignals(mintAddress: string, tokenSymbol?: string): Promise<SocialSignals | null> {
    try {
      const [twitterData, redditData, telegramData, discordData] = await Promise.allSettled([
        this.fetchTwitterSignals(mintAddress, tokenSymbol),
        this.fetchRedditSignals(mintAddress, tokenSymbol),
        this.fetchTelegramSignals(mintAddress, tokenSymbol),
        this.fetchDiscordSignals(mintAddress, tokenSymbol),
      ]);

      const socials: SocialSignals = {
        twitter: twitterData.status === 'fulfilled' ? twitterData.value : {
          mentions: 0,
          followers: 0,
          tweets24h: 0,
          sentiment: 0,
          topMentions: [],
          trending: false,
          hashtags: [],
        },
        reddit: redditData.status === 'fulfilled' ? redditData.value : {
          mentions: 0,
          upvotes: 0,
          comments: 0,
          sentiment: 0,
          subreddits: [],
        },
        telegram: telegramData.status === 'fulfilled' ? telegramData.value : {
          members: 0,
          messages24h: 0,
          activeUsers: 0,
          sentiment: 0,
        },
        discord: discordData.status === 'fulfilled' ? discordData.value : {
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

      // Calculate overall sentiment
      socials.overallSentiment = this.calculateOverallSentiment(socials);
      socials.sentimentScore = this.normalizeSentiment(socials.overallSentiment);

      return socials;
    } catch (error) {
      console.error(`Failed to extract social signals for token ${mintAddress}:`, error);
      return null;
    }
  }

  /**
   * Extract data from blockchain
   */
  private async extractFromBlockchain(mintAddress: string): Promise<any> {
    try {
      const mintPubkey = new PublicKey(mintAddress);

      // Get mint account info
      const mintAccount = await this.connection.getParsedAccountInfo(mintPubkey);
      const parsedMint = mintAccount.value?.data as ParsedAccountInfo;

      if (!parsedMint) {
        throw new Error('Invalid mint account');
      }

      // Get token metadata program info (if exists)
      const metadataPubkey = this.findMetadataAddress(mintPubkey);
      const metadataAccount = await this.connection.getAccountInfo(metadataPubkey);

      // Get initial supply and authority
      const mintInfo = parsedMint.parsed as any;

      return {
        mint: mintAddress,
        decimals: mintInfo.decimals,
        supply: mintInfo.supply,
        mintAuthority: mintInfo.mintAuthority,
        freezeAuthority: mintInfo.freezeAuthority,
        metadata: metadataAccount.data ? this.parseMetadata(metadataAccount.data) : null,
        createdAt: new Date(),
      };
    } catch (error) {
      console.error('Blockchain extraction failed:', error);
      throw error;
    }
  }

  /**
   * Extract data from external APIs
   */
  private async extractFromAPIs(mintAddress: string): Promise<any> {
    const [birdeyeData, dexscreenerData, jupiterData] = await Promise.allSettled([
      this.fetchFromBirdeye(mintAddress),
      this.fetchFromDexscreener(mintAddress),
      this.fetchFromJupiter(mintAddress),
    ]);

    return {
      birdeye: birdeyeData.status === 'fulfilled' ? birdeyeData.value : null,
      dexscreener: dexscreenerData.status === 'fulfilled' ? dexscreenerData.value : null,
      jupiter: jupiterData.status === 'fulfilled' ? jupiterData.value : null,
    };
  }

  /**
   * Fetch token data from Birdeye API
   */
  private async fetchFromBirdeye(mintAddress: string): Promise<any> {
    try {
      const apiKey = process.env.BIRDEYE_API_KEY;
      if (!apiKey) {
        throw new Error('Birdeye API key not configured');
      }

      const response = await fetch(`${API_ENDPOINTS.birdeye.token}/${mintAddress}`, {
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Birdeye API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Birdeye API failed:', error);
      throw error;
    }
  }

  /**
   * Fetch token data from Dexscreener API
   */
  private async fetchFromDexscreener(mintAddress: string): Promise<any> {
    try {
      const response = await fetch(`${API_ENDPOINTS.dexscreener.token}/${mintAddress}`);

      if (!response.ok) {
        throw new Error(`Dexscreener API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Dexscreener API failed:', error);
      throw error;
    }
  }

  /**
   * Fetch token data from Jupiter API
   */
  private async fetchFromJupiter(mintAddress: string): Promise<any> {
    try {
      const response = await fetch(`${API_ENDPOINTS.jupiter.tokens}?tags=verified,strict`);

      if (!response.ok) {
        throw new Error(`Jupiter API error: ${response.statusText}`);
      }

      const data = await response.json();
      const token = data.find((t: any) => t.address === mintAddress);
      return token || null;
    } catch (error) {
      console.error('Jupiter API failed:', error);
      throw error;
    }
  }

  /**
   * Fetch Twitter signals
   */
  private async fetchTwitterSignals(mintAddress: string, symbol?: string): Promise<any> {
    try {
      // Search for tweets mentioning the token
      const queries = [mintAddress];
      if (symbol) {
        queries.push(`$${symbol}`);
        queries.push(`#${symbol}`);
      }

      const results = await Promise.allSettled(
        queries.map(query => this.searchTwitter(query))
      );

      const tweets = results
        .filter(result => result.status === 'fulfilled')
        .map(result => (result as any).value)
        .flat();

      return {
        mentions: tweets.length,
        followers: tweets.reduce((sum, tweet) => sum + (tweet.followers || 0), 0),
        tweets24h: tweets.filter(t => this.isWithin24Hours(t.createdAt)).length,
        sentiment: this.calculateTwitterSentiment(tweets),
        topMentions: tweets
          .sort((a, b) => (b.followers || 0) - (a.followers || 0))
          .slice(0, 5),
        trending: tweets.length > 10,
        hashtags: this.extractHashtags(tweets),
      };
    } catch (error) {
      console.error('Twitter signal fetch failed:', error);
      return null;
    }
  }

  /**
   * Fetch Reddit signals
   */
  private async fetchRedditSignals(mintAddress: string, symbol?: string): Promise<any> {
    try {
      // Mock implementation - in production, use Reddit API
      return {
        mentions: Math.floor(Math.random() * 50),
        upvotes: Math.floor(Math.random() * 500),
        comments: Math.floor(Math.random() * 100),
        sentiment: (Math.random() - 0.5),
        subreddits: [
          {
            name: 'solana',
            mentions: Math.floor(Math.random() * 20),
            upvotes: Math.floor(Math.random() * 200),
            sentiment: (Math.random() - 0.5),
          },
          {
            name: 'cryptocurrency',
            mentions: Math.floor(Math.random() * 10),
            upvotes: Math.floor(Math.random() * 100),
            sentiment: (Math.random() - 0.5),
          },
        ],
      };
    } catch (error) {
      console.error('Reddit signal fetch failed:', error);
      return null;
    }
  }

  /**
   * Fetch Telegram signals
   */
  private async fetchTelegramSignals(mintAddress: string, symbol?: string): Promise<any> {
    try {
      // Mock implementation - in production, use Telegram Bot API
      return {
        members: Math.floor(Math.random() * 5000),
        messages24h: Math.floor(Math.random() * 200),
        activeUsers: Math.floor(Math.random() * 1000),
        sentiment: (Math.random() - 0.5),
      };
    } catch (error) {
      console.error('Telegram signal fetch failed:', error);
      return null;
    }
  }

  /**
   * Fetch Discord signals
   */
  private async fetchDiscordSignals(mintAddress: string, symbol?: string): Promise<any> {
    try {
      // Mock implementation - in production, use Discord Bot API
      return {
        members: Math.floor(Math.random() * 3000),
        onlineMembers: Math.floor(Math.random() * 1000),
        messages24h: Math.floor(Math.random() * 150),
        channels: [
          {
            name: 'general',
            members: Math.floor(Math.random() * 2000),
            messages24h: Math.floor(Math.random() * 100),
          },
          {
            name: 'announcements',
            members: Math.floor(Math.random() * 1500),
            messages24h: Math.floor(Math.random() * 50),
          },
        ],
      };
    } catch (error) {
      console.error('Discord signal fetch failed:', error);
      return null;
    }
  }

  /**
   * Search Twitter for token mentions
   */
  private async searchTwitter(query: string): Promise<any[]> {
    try {
      const bearerToken = process.env.TWITTER_BEARER_TOKEN;
      if (!bearerToken) {
        return [];
      }

      const response = await fetch(
        'https://api.twitter.com/2/tweets/search/recent',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${bearerToken}`,
            'Content-Type': 'application/json',
          },
          params: {
            query: query,
            'tweet.fields': 'created_at,text,author_id,public_metrics',
            'max_results': '100',
          },
        }
      );

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data.data?.map((tweet: any) => ({
        id: tweet.id,
        text: tweet.text,
        createdAt: new Date(tweet.created_at),
        followers: tweet.public_metrics?.followers_count || 0,
      })) || [];
    } catch (error) {
      console.error('Twitter search failed:', error);
      return [];
    }
  }

  /**
   * Helper methods
   */
  private findMetadataAddress(mint: PublicKey): PublicKey {
    // Calculate metadata PDA (Program Derived Address)
    // This is a simplified version - use proper calculation in production
    return new PublicKey('11111111111111111111111111111111111');
  }

  private parseMetadata(data: Buffer): any {
    // Parse token metadata program data
    // This is a simplified version - use proper deserialization in production
    try {
      return JSON.parse(data.toString());
    } catch {
      return null;
    }
  }

  private enrichTokenMetadata(blockchainData: any, apiData: any): TokenInfo {
    // Extract information from all sources and combine
    const birdeye = apiData.birdeye;
    const dexscreener = apiData.dexscreener;
    const jupiter = apiData.jupiter;

    return {
      mint: blockchainData.mint,
      name: birdeye?.name || dexscreener?.name || jupiter?.name || 'Unknown Token',
      symbol: birdeye?.symbol || dexscreener?.symbol || jupiter?.symbol || 'UNK',
      decimals: blockchainData.decimals || 9,
      logoURI: birdeye?.logoURI || jupiter?.logoURI,
      description: birdeye?.description,
      website: birdeye?.website || jupiter?.website,
      twitter: birdeye?.twitter,
      telegram: birdeye?.telegram,
      discord: birdeye?.discord,
      creators: birdeye?.creators || [],
      createdAt: blockchainData.createdAt,
      updatedAt: new Date(),
    };
  }

  private processMetricsData(birdeyeData: any, dexscreenerData: any, jupiterData: any): TokenMetrics {
    // Process and normalize metrics from different sources
    return {
      mint: birdeyeData?.address || dexscreenerData?.baseToken?.address || '',
      price: birdeyeData?.price?.value || 0,
      priceChange1h: birdeyeData?.priceChange1h || 0,
      priceChange4h: birdeyeData?.priceChange4h || 0,
      priceChange24h: birdeyeData?.priceChange24h || 0,
      volume1h: birdeyeData?.volume1h || 0,
      volume4h: birdeyeData?.volume4h || 0,
      volume24h: birdeyeData?.volume24h || 0,
      marketCap: birdeyeData?.marketCap || 0,
      fullyDilutedValuation: birdeyeData?.fdv || 0,
      circulatingSupply: birdeyeData?.supply || 0,
      totalSupply: birdeyeData?.totalSupply || 0,
      liquidity: {
        total: birdeyeData?.liquidity || 0,
        solReserve: 0,
        tokenReserve: 0,
        pools: [],
        health: 50,
        isLocked: false,
      },
      holders: {
        total: 0,
        unique: 0,
        topHolders: [],
        concentration: 100,
        smartWallets: 0,
        smartWalletBalance: 0,
      },
      lastUpdated: new Date(),
    };
  }

  private async getSignificantTransactions(mintAddress: string): Promise<any[]> {
    // Fetch and filter significant transactions for lifecycle analysis
    // This is a simplified version
    return [];
  }

  private analyzeLifecycleStages(transactions: any[]): TokenLifecycleInfo {
    // Analyze transaction history to determine lifecycle stages
    return {
      current: 'launched',
      stage: 1,
      totalStages: 4,
      progress: 25,
      historicalStages: [
        {
          stage: 'launched',
          timestamp: new Date(),
          details: 'Token deployed',
        },
      ],
    };
  }

  private async analyzeContract(mintAddress: string): Promise<any> {
    // Analyze contract for security assessment
    return {
      verified: false,
      sourceCode: false,
      risk: 'MEDIUM',
    };
  }

  private async analyzeLiquidityLock(mintAddress: string): Promise<any> {
    // Analyze liquidity lock status
    return {
      locked: false,
      amount: 0,
      duration: 0,
    };
  }

  private async analyzeHolders(mintAddress: string): Promise<any> {
    // Analyze holder distribution
    return {
      total: 0,
      concentration: 100,
      topHolders: [],
    };
  }

  private processSecurityData(contractInfo: any, liquidityInfo: any, holderInfo: any): TokenSecurity {
    return {
      score: 50,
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
        verified: contractInfo?.verified || false,
        sourceCode: contractInfo?.sourceCode || false,
        verifier: '',
      },
      liquidityLock: {
        locked: liquidityInfo?.locked || false,
        lockerAddress: '',
        amount: liquidityInfo?.amount || 0,
        duration: liquidityInfo?.duration || 0,
        locker: '',
      },
    };
  }

  private calculateOverallSentiment(socials: SocialSignals): number {
    const twitterWeight = 0.4;
    const redditWeight = 0.3;
    const telegramWeight = 0.2;
    const discordWeight = 0.1;

    return (
      socials.twitter.sentiment * twitterWeight +
      socials.reddit.sentiment * redditWeight +
      socials.telegram.sentiment * telegramWeight +
      socials.discord.sentiment * discordWeight
    );
  }

  private normalizeSentiment(sentiment: number): number {
    return Math.max(-1, Math.min(1, sentiment));
  }

  private calculateTwitterSentiment(tweets: any[]): number {
    if (tweets.length === 0) return 0;

    const positive = tweets.filter(t => t.sentiment > 0.1).length;
    const negative = tweets.filter(t => t.sentiment < -0.1).length;
    const total = tweets.length;

    return (positive - negative) / total;
  }

  private extractHashtags(tweets: any[]): string[] {
    const hashtags = new Set<string>();
    tweets.forEach(tweet => {
      const matches = tweet.text.match(/#\w+/g);
      matches?.forEach(tag => hashtags.add(tag));
    });
    return Array.from(hashtags);
  }

  private isWithin24Hours(date: Date): boolean {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    return date >= twentyFourHoursAgo;
  }

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data as T;
  }

  private setCache<T>(key: string, data: T, ttl = this.defaultTTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  /**
   * Clear cache
   */
  public clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  public getCacheStats() {
    return {
      size: this.cache.size,
      ttl: this.defaultTTL,
      hitRate: 'N/A', // Could implement hit rate tracking
    };
  }
}

export const tokenMetadataExtractor = new TokenMetadataExtractor(
  new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com')
);