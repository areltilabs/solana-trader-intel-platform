/**
 * Twitter monitoring service for detecting Solana token addresses
 * Monitors specified Twitter accounts for new tweets and automatically detects
 * Solana token addresses and pair tokens with translation support for Chinese tokens
 */

import { TwitterTokenDetection, DetectedAddress, TokenInfo } from '@/types/token.types';

// List of KOL (Key Opinion Leader) accounts to monitor
const KOL_ACCOUNTS = [
  { username: 'Bluntz', isKOL: true },
  { username: 'CryptoGod', isKOL: true },
  { username: 'SolWhale', isKOL: true },
  { username: 'TokenHunter', isKOL: true },
  { username: 'CryptoKing', isKOL: true },
  { username: 'AlphaCalls', isKOL: true },
  { username: 'DeFiMaster', isKOL: true },
  { username: 'Memecoins', isKOL: true },
  { username: 'SolanaTips', isKOL: true },
  { username: 'CryptoAlerts', isKOL: true },
];

// Keywords to identify potential token mentions
const TOKEN_KEYWORDS = [
  'solana', 'token', 'meme', 'new token', 'just launched', 'dxsale', 'fair launch',
  '100x', 'moon', 'gem', 'alpha', 'early', 'presale', 'ido', 'ico',
];

// Solana address regex pattern (Base58)
const SOLANA_ADDRESS_REGEX = /[1-9A-HJ-NP-Za-km-z]{32,44}/g;

// Chinese character regex for translation detection
const CHINESE_CHAR_REGEX = /[\u4e00-\u9fff]/;

export class TwitterMonitor {
  private isRunning = false;
  private scanInterval = 30000; // 30 seconds
  private lastChecked = new Map<string, Date>();
  private subscribers: ((detection: TwitterTokenDetection) => void)[] = [];
  private errorSubscribers: ((error: Error) => void)[] = [];
  private translatorEndpoint = process.env.TRANSLATOR_ENDPOINT;

  constructor() {
    // Initialize last checked timestamps
    KOL_ACCOUNTS.forEach(account => {
      this.lastChecked.set(account.username, new Date());
    });
  }

  /**
   * Start Twitter monitoring
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Twitter monitor is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting Twitter monitor...');

    try {
      await this.performInitialScan();
      this.startPeriodicMonitoring();
      console.log('Twitter monitor started successfully');
    } catch (error) {
      this.isRunning = false;
      console.error('Failed to start Twitter monitor:', error);
      throw error;
    }
  }

  /**
   * Stop Twitter monitoring
   */
  public stop(): void {
    this.isRunning = false;
    console.log('Twitter monitor stopped');
  }

  /**
   * Subscribe to new token detections
   */
  public onTokenDetected(callback: (detection: TwitterTokenDetection) => void): void {
    this.subscribers.push(callback);
  }

  /**
   * Subscribe to monitoring errors
   */
  public onError(callback: (error: Error) => void): void {
    this.errorSubscribers.push(callback);
  }

  /**
   * Add accounts to monitor
   */
  public addAccounts(accounts: string[]): void {
    accounts.forEach(username => {
      this.lastChecked.set(username.toLowerCase(), new Date());
    });
  }

  /**
   * Remove accounts from monitoring
   */
  public removeAccounts(accounts: string[]): void {
    accounts.forEach(username => {
      this.lastChecked.delete(username.toLowerCase());
    });
  }

  /**
   * Get monitored accounts
   */
  public getMonitoredAccounts(): string[] {
    return Array.from(this.lastChecked.keys());
  }

  /**
   * Get detection statistics
   */
  public getStatistics() {
    return {
      accountsMonitored: this.lastChecked.size,
      lastScan: new Date(),
      averageScanTime: this.scanInterval,
    };
  }

  /**
   * Perform initial scan of all monitored accounts
   */
  private async performInitialScan(): Promise<void> {
    console.log('Performing initial Twitter scan...');

    for (const account of this.getMonitoredAccounts()) {
      try {
        await this.scanAccount(account);
        await this.delay(1000); // Rate limiting
      } catch (error) {
        console.error(`Failed to scan account ${account}:`, error);
      }
    }

    console.log('Initial Twitter scan completed');
  }

  /**
   * Start periodic monitoring
   */
  private startPeriodicMonitoring(): void {
    setInterval(() => {
      if (this.isRunning) {
        this.performPeriodicScan();
      }
    }, this.scanInterval);
  }

  /**
   * Perform periodic scan of monitored accounts
   */
  private async performPeriodicScan(): Promise<void> {
    const startTime = Date.now();

    try {
      const scanPromises = this.getMonitoredAccounts().map(async (username) => {
        try {
          await this.scanAccount(username);
        } catch (error) {
          console.error(`Failed to scan account ${username}:`, error);
        }
      });

      await Promise.allSettled(scanPromises);

      const scanTime = Date.now() - startTime;
      console.log(`Twitter scan completed in ${scanTime}ms`);
    } catch (error) {
      console.error('Periodic Twitter scan failed:', error);
      this.notifyError(error as Error);
    }
  }

  /**
   * Scan a specific Twitter account for new tweets
   */
  private async scanAccount(username: string): Promise<void> {
    const lastChecked = this.lastChecked.get(username);
    if (!lastChecked) return;

    try {
      const tweets = await this.fetchRecentTweets(username, lastChecked);

      for (const tweet of tweets) {
        const detection = await this.analyzeTweet(tweet, username);

        if (detection) {
          this.notifySubscribers(detection);
        }

        // Update last checked timestamp
        if (tweet.createdAt > lastChecked) {
          this.lastChecked.set(username, tweet.createdAt);
        }
      }
    } catch (error) {
      console.error(`Failed to scan account ${username}:`, error);
      throw error;
    }
  }

  /**
   * Fetch recent tweets from Twitter account
   */
  private async fetchRecentTweets(username: string, since: Date): Promise<Tweet[]> {
    try {
      // Try different Twitter API methods in order of preference
      const methods = [
        () => this.fetchFromTwitterAPI(username, since),
        () => this.fetchFromHelius(username, since),
        () => this.fetchFromApify(username, since),
      ];

      for (const method of methods) {
        try {
          const tweets = await method();
          if (tweets.length > 0) {
            return tweets;
          }
        } catch (error) {
          console.warn(`Twitter API method failed for ${username}:`, error);
          continue;
        }
      }

      return [];
    } catch (error) {
      console.error(`Failed to fetch tweets for ${username}:`, error);
      throw error;
    }
  }

  /**
   * Fetch from Twitter API (official API)
   */
  private async fetchFromTwitterAPI(username: string, since: Date): Promise<Tweet[]> {
    const bearerToken = process.env.TWITTER_BEARER_TOKEN;
    if (!bearerToken) {
      throw new Error('Twitter bearer token not configured');
    }

    const response = await fetch(
      `https://api.twitter.com/2/users/by/username/${username}/tweets`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${bearerToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          'tweet.fields': 'created_at,text,author_id,public_metrics',
          'start_time': since.toISOString(),
          'max_results': '100',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data?.map((tweet: any) => ({
      id: tweet.id,
      text: tweet.text,
      authorId: tweet.author_id,
      createdAt: new Date(tweet.created_at),
      publicMetrics: tweet.public_metrics,
    })) || [];
  }

  /**
   * Fetch from Helius (Twitter data provider)
   */
  private async fetchFromHelius(username: string, since: Date): Promise<Tweet[]> {
    const apiKey = process.env.HELIUS_API_KEY;
    if (!apiKey) {
      throw new Error('Helius API key not configured');
    }

    const response = await fetch(
      `https://api.helius.xyz/v0/twitter/${username}/tweets`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
        params: {
          'since': since.getTime(),
          'limit': '100',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Helius Twitter API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.tweets?.map((tweet: any) => ({
      id: tweet.id,
      text: tweet.text,
      authorId: tweet.author_id,
      createdAt: new Date(tweet.created_at),
      publicMetrics: tweet.public_metrics,
    })) || [];
  }

  /**
   * Fetch from Apify (Twitter scraper fallback)
   */
  private async fetchFromApify(username: string, since: Date): Promise<Tweet[]> {
    const apifyToken = process.env.APIFY_TOKEN;
    if (!apifyToken) {
      throw new Error('Apify token not configured');
    }

    const response = await fetch('https://api.apify.com/v2/actor-project/twitter-scraper', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apifyToken}`,
      },
      body: JSON.stringify({
        username,
        since: since.toISOString(),
        maxResults: 100,
      }),
    });

    if (!response.ok) {
      throw new Error(`Apify API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.tweets?.map((tweet: any) => ({
      id: tweet.id,
      text: tweet.text,
      authorId: tweet.author_id,
      createdAt: new Date(tweet.created_at),
      publicMetrics: tweet.public_metrics,
    })) || [];
  }

  /**
   * Analyze tweet for token addresses and create detection
   */
  private async analyzeTweet(tweet: Tweet, username: string): Promise<TwitterTokenDetection | null> {
    try {
      // Check if tweet contains token keywords
      const hasKeywords = TOKEN_KEYWORDS.some(keyword =>
        tweet.text.toLowerCase().includes(keyword)
      );

      if (!hasKeywords && !SOLANA_ADDRESS_REGEX.test(tweet.text)) {
        return null;
      }

      // Extract potential Solana addresses
      const potentialAddresses = tweet.text.match(SOLANA_ADDRESS_REGEX) || [];
      const detectedAddresses: DetectedAddress[] = [];

      for (const address of potentialAddresses) {
        const detectedAddress: DetectedAddress = {
          address,
          type: await this.determineAddressType(address, tweet.text),
          confidence: this.calculateAddressConfidence(address, tweet.text),
          context: this.extractAddressContext(tweet.text, address),
        };
        detectedAddresses.push(detectedAddress);
      }

      if (detectedAddresses.length === 0) {
        return null;
      }

      // Calculate sentiment
      const sentiment = await this.analyzeSentiment(tweet.text);

      // Check if account is KOL
      const accountInfo = KOL_ACCOUNTS.find(acc => acc.username === username);
      const isKOL = accountInfo?.isKOL || false;

      // Detect Chinese characters and prepare for translation
      const hasChinese = CHINESE_CHAR_REGEX.test(tweet.text);

      return {
        tweetId: tweet.id,
        username,
        text: tweet.text,
        detectedAddresses,
        sentiment,
        createdAt: tweet.createdAt,
        isKOL,
        followers: tweet.publicMetrics?.followers_count || 0,
        confidence: this.calculateDetectionConfidence(detectedAddresses, isKOL, hasChinese),
      };
    } catch (error) {
      console.error(`Failed to analyze tweet ${tweet.id}:`, error);
      return null;
    }
  }

  /**
   * Determine address type based on context
   */
  private async determineAddressType(address: string, tweetText: string): Promise<'TOKEN_MINT' | 'TOKEN_PAIR' | 'UNKNOWN'> {
    // Simple heuristic - can be enhanced with blockchain queries
    const tokenKeywords = ['token', 'mint', 'contract'];
    const pairKeywords = ['pair', 'pool', 'lp', 'liquidity'];

    const context = tweetText.toLowerCase();

    if (tokenKeywords.some(keyword => context.includes(keyword))) {
      return 'TOKEN_MINT';
    }

    if (pairKeywords.some(keyword => context.includes(keyword))) {
      return 'TOKEN_PAIR';
    }

    // If address is 32 characters, likely a token mint
    if (address.length === 43 || address.length === 44) {
      return 'TOKEN_MINT';
    }

    return 'UNKNOWN';
  }

  /**
   * Calculate confidence for address detection
   */
  private calculateAddressConfidence(address: string, tweetText: string): number {
    let confidence = 0.5; // Base confidence

    // Boost confidence if address is in crypto context
    if (tweetText.toLowerCase().includes('solana')) confidence += 0.2;
    if (tweetText.toLowerCase().includes('token')) confidence += 0.2;

    // Address length validation (43-44 chars for Solana)
    if (address.length >= 43 && address.length <= 44) confidence += 0.1;

    // Check if address is valid Base58
    if (/^[1-9A-HJ-NP-Za-km-z]+$/.test(address)) confidence += 0.1;

    return Math.min(1, confidence);
  }

  /**
   * Extract context around detected address
   */
  private extractAddressContext(tweetText: string, address: string): string {
    const index = tweetText.indexOf(address);
    if (index === -1) return '';

    const start = Math.max(0, index - 50);
    const end = Math.min(tweetText.length, index + address.length + 50);

    let context = tweetText.substring(start, end);
    context = context.replace(address, `[${address}]`);

    return context;
  }

  /**
   * Analyze sentiment of tweet text
   */
  private async analyzeSentiment(text: string): Promise<number> {
    try {
      // Use AI model or simple keyword-based sentiment
      const positiveWords = ['moon', '100x', 'gem', 'bullish', 'buy', 'hold', 'great', 'amazing'];
      const negativeWords = ['rug', 'scam', 'dump', 'bearish', 'sell', 'avoid', 'bad', 'terrible'];

      const lowerText = text.toLowerCase();
      const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
      const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;

      const total = positiveCount + negativeCount;
      if (total === 0) return 0;

      return (positiveCount - negativeCount) / total;
    } catch (error) {
      console.error('Sentiment analysis failed:', error);
      return 0;
    }
  }

  /**
   * Calculate overall detection confidence
   */
  private calculateDetectionConfidence(
    addresses: DetectedAddress[],
    isKOL: boolean,
    hasChinese: boolean
  ): number {
    let confidence = 0;

    // Address confidences
    const avgAddressConfidence = addresses.reduce((sum, addr) => sum + addr.confidence, 0) / addresses.length;
    confidence += avgAddressConfidence * 0.5;

    // KOL boost
    if (isKOL) confidence += 0.3;

    // Multiple addresses boost
    if (addresses.length > 1) confidence += 0.1;

    // Chinese content boost (high-value target)
    if (hasChinese) confidence += 0.1;

    return Math.min(1, confidence);
  }

  /**
   * Check if text contains Chinese characters and prepare translation
   */
  public containsChinese(text: string): boolean {
    return CHINESE_CHAR_REGEX.test(text);
  }

  /**
   * Translate Chinese token name/symbol to English
   */
  public async translateToEnglish(text: string): Promise<{ translated: string; confidence: number }> {
    try {
      if (!this.containsChinese(text)) {
        return { translated: text, confidence: 1 };
      }

      // Use translation API
      const response = await fetch(`${this.translatorEndpoint}/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          source: 'zh',
          target: 'en',
        }),
      });

      if (!response.ok) {
        throw new Error('Translation API failed');
      }

      const data = await response.json();
      return {
        translated: data.translatedText,
        confidence: data.confidence || 0.5,
      };
    } catch (error) {
      console.error('Translation failed:', error);
      return { translated: text, confidence: 0.5 };
    }
  }

  /**
   * Notify subscribers of new token detection
   */
  private notifySubscribers(detection: TwitterTokenDetection): void {
    this.subscribers.forEach(callback => {
      try {
        callback(detection);
      } catch (error) {
        console.error('Error notifying Twitter detection subscriber:', error);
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

  /**
   * Delay execution for rate limiting
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Tweet interface
interface Tweet {
  id: string;
  text: string;
  authorId: string;
  createdAt: Date;
  publicMetrics?: {
    followers_count?: number;
    like_count?: number;
    retweet_count?: number;
  };
}

// Singleton instance
export const twitterMonitor = new TwitterMonitor();