/**
 * Real-time metrics tracking system for Solana tokens
 * Tracks volume, FDV, market cap, price movements, chart patterns, and liquidity pool composition
 */

import { TokenMetrics, TokenUpdate, LiquidityPool, TokenTechnicals } from '@/types/token.types';

// WebSocket connection configuration
const WEBSOCKET_CONFIG = {
  reconnectInterval: 5000,
  maxReconnectAttempts: 10,
  heartbeatInterval: 30000,
  bufferSize: 1000,
};

// Data source configurations
const DATA_SOURCES = {
  helius: {
    wsUrl: process.env.HELIUS_WS_URL || 'wss://api.mainnet-beta.solana.com',
    apiUrl: process.env.NEXT_PUBLIC_HELIUS_RPC || 'https://api.mainnet-beta.solana.com',
  },
  jupiter: {
    priceApi: 'https://price.jup.ag/v4/price',
  },
  birdeye: {
    wsUrl: process.env.BIRDEYE_WS_URL,
    apiUrl: 'https://public-api.birdeye.so/public',
  },
};

export class RealTimeMetricsTracker {
  private isRunning = false;
  private websockets = new Map<string, WebSocket>();
  private subscribers = new Map<string, Set<(metrics: TokenMetrics) => void>>();
  private metricsCache = new Map<string, TokenMetrics>();
  private lastUpdates = new Map<string, Date>();
  private reconnectAttempts = new Map<string, number>();
  private buffer = new Map<string, TokenUpdate[]>();
  private updateInterval = 1000; // 1 second

  constructor() {
    this.initializeHeartbeat();
  }

  /**
   * Start the real-time metrics tracker
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Real-time metrics tracker is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting real-time metrics tracker...');

    try {
      await this.connectToDataSources();
      this.startPeriodicUpdates();
      console.log('Real-time metrics tracker started successfully');
    } catch (error) {
      this.isRunning = false;
      console.error('Failed to start real-time metrics tracker:', error);
      throw error;
    }
  }

  /**
   * Stop the real-time metrics tracker
   */
  public stop(): void {
    this.isRunning = false;
    console.log('Stopping real-time metrics tracker...');

    // Close all WebSocket connections
    this.websockets.forEach((ws, source) => {
      try {
        ws.close();
        console.log(`Closed WebSocket connection to ${source}`);
      } catch (error) {
        console.error(`Error closing WebSocket to ${source}:`, error);
      }
    });

    this.websockets.clear();
    this.buffer.clear();
    console.log('Real-time metrics tracker stopped');
  }

  /**
   * Subscribe to real-time metrics for a token
   */
  public subscribeToToken(mint: string, callback: (metrics: TokenMetrics) => void): void {
    if (!this.subscribers.has(mint)) {
      this.subscribers.set(mint, new Set());
    }

    this.subscribers.get(mint)!.add(callback);

    // Send current cached metrics if available
    const cachedMetrics = this.metricsCache.get(mint);
    if (cachedMetrics) {
      try {
        callback(cachedMetrics);
      } catch (error) {
        console.error(`Error sending cached metrics to subscriber for ${mint}:`, error);
      }
    }

    console.log(`Added subscriber for token ${mint}. Total subscribers: ${this.subscribers.get(mint)!.size}`);
  }

  /**
   * Unsubscribe from real-time metrics for a token
   */
  public unsubscribeFromToken(mint: string, callback: (metrics: TokenMetrics) => void): void {
    const subscribers = this.subscribers.get(mint);
    if (subscribers) {
      subscribers.delete(callback);

      if (subscribers.size === 0) {
        this.subscribers.delete(mint);
        // Optionally remove token from cache if no subscribers
        // this.metricsCache.delete(mint);
      }
    }

    console.log(`Removed subscriber for token ${mint}. Remaining subscribers: ${subscribers?.size || 0}`);
  }

  /**
   * Get current metrics for a token
   */
  public getCurrentMetrics(mint: string): TokenMetrics | null {
    return this.metricsCache.get(mint) || null;
  }

  /**
   * Get recent updates for a token
   */
  public getRecentUpdates(mint: string, count = 100): TokenUpdate[] {
    const updates = this.buffer.get(mint) || [];
    return updates.slice(-count);
  }

  /**
   * Get tracked tokens list
   */
  public getTrackedTokens(): string[] {
    return Array.from(this.subscribers.keys());
  }

  /**
   * Get tracker statistics
   */
  public getStatistics() {
    return {
      isRunning: this.isRunning,
      trackedTokens: this.subscribers.size,
      totalSubscribers: Array.from(this.subscribers.values()).reduce((sum, set) => sum + set.size, 0),
      activeConnections: this.websockets.size,
      cacheSize: this.metricsCache.size,
      bufferSize: Array.from(this.buffer.values()).reduce((sum, updates) => sum + updates.length, 0),
    };
  }

  /**
   * Connect to data sources
   */
  private async connectToDataSources(): Promise<void> {
    const connections = [
      this.connectToHelius(),
      this.connectToJupiter(),
      this.connectToBirdeye(),
    ];

    await Promise.allSettled(connections);
  }

  /**
   * Connect to Helius WebSocket for blockchain data
   */
  private async connectToHelius(): Promise<void> {
    try {
      const ws = new WebSocket(DATA_SOURCES.helius.wsUrl);

      ws.onopen = () => {
        console.log('Connected to Helius WebSocket');
        this.websockets.set('helius', ws);
        this.reconnectAttempts.set('helius', 0);

        // Subscribe to account changes for tracked tokens
        this.subscribeToTokenUpdates(ws);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleHeliusUpdate(data);
        } catch (error) {
          console.error('Error processing Helius message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('Helius WebSocket error:', error);
      };

      ws.onclose = () => {
        console.log('Helius WebSocket closed');
        this.websockets.delete('helius');
        this.scheduleReconnect('helius');
      };

    } catch (error) {
      console.error('Failed to connect to Helius:', error);
    }
  }

  /**
   * Connect to Jupiter API for price data
   */
  private async connectToJupiter(): Promise<void> {
    try {
      // Jupiter uses REST API, not WebSocket
      // We'll poll for price updates
      console.log('Connected to Jupiter price API');

      // Start price polling
      setInterval(() => {
        if (this.isRunning) {
          this.updateJupiterPrices();
        }
      }, this.updateInterval);

    } catch (error) {
      console.error('Failed to connect to Jupiter:', error);
    }
  }

  /**
   * Connect to Birdeye WebSocket for market data
   */
  private async connectToBirdeye(): Promise<void> {
    try {
      if (!DATA_SOURCES.birdeye.wsUrl) {
        console.log('Birdeye WebSocket URL not configured, skipping');
        return;
      }

      const ws = new WebSocket(DATA_SOURCES.birdeye.wsUrl);

      ws.onopen = () => {
        console.log('Connected to Birdeye WebSocket');
        this.websockets.set('birdeye', ws);
        this.reconnectAttempts.set('birdeye', 0);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleBirdeyeUpdate(data);
        } catch (error) {
          console.error('Error processing Birdeye message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('Birdeye WebSocket error:', error);
      };

      ws.onclose = () => {
        console.log('Birdeye WebSocket closed');
        this.websockets.delete('birdeye');
        this.scheduleReconnect('birdeye');
      };

    } catch (error) {
      console.error('Failed to connect to Birdeye:', error);
    }
  }

  /**
   * Subscribe to token updates on WebSocket
   */
  private subscribeToTokenUpdates(ws: WebSocket): void {
    const trackedTokens = this.getTrackedTokens();

    if (trackedTokens.length > 0) {
      const subscription = {
        jsonrpc: '2.0',
        id: 1,
        method: 'accountSubscribe',
        params: [
          trackedTokens,
          {
            encoding: 'base64',
          },
        ],
      };

      ws.send(JSON.stringify(subscription));
    }
  }

  /**
   * Handle Helius WebSocket updates
   */
  private handleHeliusUpdate(data: any): void {
    if (data.method === 'accountNotification') {
      const accountInfo = data.params.result.value;
      if (accountInfo) {
        // Extract mint address and update metrics
        // This is a simplified version - implement proper parsing
        console.log('Received Helius account update:', accountInfo);
      }
    }
  }

  /**
   * Handle Birdeye WebSocket updates
   */
  private handleBirdeyeUpdate(data: any): void {
    if (data.type === 'price_update') {
      const { mint, price, volume, marketCap } = data;
      this.updateTokenMetrics(mint, {
        price,
        volume24h: volume,
        marketCap,
      });
    } else if (data.type === 'liquidity_update') {
      const { mint, liquidity } = data;
      this.updateLiquidityMetrics(mint, liquidity);
    }
  }

  /**
   * Update Jupiter prices for tracked tokens
   */
  private async updateJupiterPrices(): Promise<void> {
    try {
      const trackedTokens = this.getTrackedTokens();
      if (trackedTokens.length === 0) return;

      const response = await fetch(
        `${DATA_SOURCES.jupiter.priceApi}?ids=${trackedTokens.join(',')}`
      );

      if (!response.ok) {
        throw new Error(`Jupiter API error: ${response.statusText}`);
      }

      const data = await response.json();

      Object.entries(data.data || {}).forEach(([mint, priceData]: [string, any]) => {
        this.updateTokenMetrics(mint, {
          price: priceData.price,
          priceChange24h: priceData.priceChange24h || 0,
        });
      });
    } catch (error) {
      console.error('Failed to update Jupiter prices:', error);
    }
  }

  /**
   * Update token metrics
   */
  private updateTokenMetrics(mint: string, updates: Partial<TokenMetrics>): void {
    const currentMetrics = this.metricsCache.get(mint) || this.createDefaultMetrics(mint);

    const updatedMetrics = {
      ...currentMetrics,
      ...updates,
      lastUpdated: new Date(),
    };

    // Calculate price changes
    if (updates.price !== undefined && currentMetrics.price !== undefined) {
      const priceChange = (updates.price - currentMetrics.price) / currentMetrics.price;

      // Update different time period changes
      const timeSinceLastUpdate = Date.now() - (currentMetrics.lastUpdated?.getTime() || Date.now());

      if (timeSinceLastUpdate <= 60 * 60 * 1000) { // Within 1 hour
        updatedMetrics.priceChange1h = priceChange * 100;
      }
      if (timeSinceLastUpdate <= 4 * 60 * 60 * 1000) { // Within 4 hours
        updatedMetrics.priceChange4h = priceChange * 100;
      }
      updatedMetrics.priceChange24h = priceChange * 100;
    }

    // Update cache
    this.metricsCache.set(mint, updatedMetrics);
    this.lastUpdates.set(mint, new Date());

    // Add to buffer
    this.addToBuffer(mint, {
      type: 'PRICE_UPDATE',
      timestamp: new Date(),
      data: updates,
      source: 'real-time-tracker',
    });

    // Notify subscribers
    this.notifySubscribers(mint, updatedMetrics);

    console.log(`Updated metrics for ${mint}: price=${updatedMetrics.price}, change24h=${updatedMetrics.priceChange24h.toFixed(2)}%`);
  }

  /**
   * Update liquidity metrics
   */
  private updateLiquidityMetrics(mint: string, liquidityData: any): void {
    const currentMetrics = this.metricsCache.get(mint);
    if (!currentMetrics) return;

    const updatedLiquidity: TokenMetrics['liquidity'] = {
      ...currentMetrics.liquidity,
      total: liquidityData.total || currentMetrics.liquidity.total,
      solReserve: liquidityData.solReserve || currentMetrics.liquidity.solReserve,
      tokenReserve: liquidityData.tokenReserve || currentMetrics.liquidity.tokenReserve,
      health: this.calculateLiquidityHealth(liquidityData),
    };

    const updatedMetrics = {
      ...currentMetrics,
      liquidity: updatedLiquidity,
      lastUpdated: new Date(),
    };

    this.metricsCache.set(mint, updatedMetrics);
    this.notifySubscribers(mint, updatedMetrics);
  }

  /**
   * Calculate liquidity health score
   */
  private calculateLiquidityHealth(liquidityData: any): number {
    if (!liquidityData.total) return 0;

    let health = 0;

    // Base health from total liquidity
    if (liquidityData.total > 100000) health += 40; // $100k+ SOL
    else if (liquidityData.total > 50000) health += 30; // $50k+ SOL
    else if (liquidityData.total > 10000) health += 20; // $10k+ SOL

    // Lock status bonus
    if (liquidityData.locked) health += 30;

    // Pool diversity bonus
    if (liquidityData.poolCount && liquidityData.poolCount > 1) health += 20;

    // Balanced reserves bonus
    if (liquidityData.solReserve && liquidityData.tokenReserve) {
      const ratio = Math.min(liquidityData.solReserve, liquidityData.tokenReserve) /
                   Math.max(liquidityData.solReserve, liquidityData.tokenReserve);
      health += ratio * 10;
    }

    return Math.min(100, health);
  }

  /**
   * Create default metrics for a token
   */
  private createDefaultMetrics(mint: string): TokenMetrics {
    return {
      mint,
      price: 0,
      priceChange1h: 0,
      priceChange4h: 0,
      priceChange24h: 0,
      volume1h: 0,
      volume4h: 0,
      volume24h: 0,
      marketCap: 0,
      fullyDilutedValuation: 0,
      circulatingSupply: 0,
      totalSupply: 0,
      liquidity: {
        total: 0,
        solReserve: 0,
        tokenReserve: 0,
        pools: [],
        health: 0,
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

  /**
   * Start periodic updates
   */
  private startPeriodicUpdates(): void {
    setInterval(() => {
      if (this.isRunning) {
        this.performPeriodicUpdate();
      }
    }, this.updateInterval);
  }

  /**
   * Perform periodic update
   */
  private performPeriodicUpdate(): void {
    // This can include cleanup, aggregation, and other periodic tasks
    const now = Date.now();

    // Clean old buffer entries
    this.buffer.forEach((updates, mint) => {
      const recent = updates.filter(update =>
        now - update.timestamp.getTime() < 60 * 60 * 1000 // Keep last hour
      );
      if (recent.length !== updates.length) {
        this.buffer.set(mint, recent);
      }
    });

    // Periodically fetch comprehensive data for active tokens
    const activeTokens = Array.from(this.subscribers.keys());
    if (activeTokens.length > 0) {
      this.fetchComprehensiveMetrics(activeTokens.slice(0, 10)); // Limit to 10 tokens per update
    }
  }

  /**
   * Fetch comprehensive metrics from multiple sources
   */
  private async fetchComprehensiveMetrics(mints: string[]): Promise<void> {
    try {
      // Fetch from multiple APIs and combine
      const [birdeyeData, dexscreenerData] = await Promise.allSettled([
        this.fetchBirdeyeMetrics(mints),
        this.fetchDexscreenerMetrics(mints),
      ]);

      if (birdeyeData.status === 'fulfilled') {
        this.processBirdeyeMetrics(birdeyeData.value);
      }

      if (dexscreenerData.status === 'fulfilled') {
        this.processDexscreenerMetrics(dexscreenerData.value);
      }
    } catch (error) {
      console.error('Failed to fetch comprehensive metrics:', error);
    }
  }

  /**
   * Fetch metrics from Birdeye API
   */
  private async fetchBirdeyeMetrics(mints: string[]): Promise<any> {
    // Implementation would call Birdeye API
    return {};
  }

  /**
   * Fetch metrics from Dexscreener API
   */
  private async fetchDexscreenerMetrics(mints: string[]): Promise<any> {
    // Implementation would call Dexscreener API
    return {};
  }

  /**
   * Process Birdeye metrics
   */
  private processBirdeyeMetrics(data: any): void {
    // Process and update metrics
  }

  /**
   * Process Dexscreener metrics
   */
  private processDexscreenerMetrics(data: any): void {
    // Process and update metrics
  }

  /**
   * Add update to buffer
   */
  private addToBuffer(mint: string, update: TokenUpdate): void {
    if (!this.buffer.has(mint)) {
      this.buffer.set(mint, []);
    }

    const updates = this.buffer.get(mint)!;
    updates.push(update);

    // Limit buffer size
    if (updates.length > WEBSOCKET_CONFIG.bufferSize) {
      updates.shift();
    }
  }

  /**
   * Notify subscribers of metrics updates
   */
  private notifySubscribers(mint: string, metrics: TokenMetrics): void {
    const subscribers = this.subscribers.get(mint);
    if (!subscribers) return;

    subscribers.forEach(callback => {
      try {
        callback(metrics);
      } catch (error) {
        console.error(`Error notifying subscriber for ${mint}:`, error);
      }
    });
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect(source: string): void {
    const attempts = this.reconnectAttempts.get(source) || 0;

    if (attempts < WEBSOCKET_CONFIG.maxReconnectAttempts) {
      this.reconnectAttempts.set(source, attempts + 1);

      setTimeout(() => {
        console.log(`Attempting to reconnect to ${source} (attempt ${attempts + 1})`);
        this.reconnect(source);
      }, WEBSOCKET_CONFIG.reconnectInterval);
    } else {
      console.error(`Max reconnection attempts reached for ${source}`);
    }
  }

  /**
   * Reconnect to a data source
   */
  private async reconnect(source: string): Promise<void> {
    try {
      switch (source) {
        case 'helius':
          await this.connectToHelius();
          break;
        case 'birdeye':
          await this.connectToBirdeye();
          break;
        // Jupiter doesn't use WebSocket
      }
    } catch (error) {
      console.error(`Reconnection failed for ${source}:`, error);
      this.scheduleReconnect(source);
    }
  }

  /**
   * Initialize heartbeat for connections
   */
  private initializeHeartbeat(): void {
    setInterval(() => {
      if (!this.isRunning) return;

      // Send heartbeat to all WebSocket connections
      this.websockets.forEach((ws, source) => {
        if (ws.readyState === WebSocket.OPEN) {
          try {
            ws.send(JSON.stringify({ type: 'heartbeat' }));
          } catch (error) {
            console.error(`Failed to send heartbeat to ${source}:`, error);
          }
        }
      });
    }, WEBSOCKET_CONFIG.heartbeatInterval);
  }

  /**
   * Clear cache and buffers
   */
  public clearCache(): void {
    this.metricsCache.clear();
    this.buffer.clear();
    console.log('Cleared all caches and buffers');
  }
}

// Singleton instance
export const realTimeMetricsTracker = new RealTimeMetricsTracker();