/**
 * Token lifecycle monitoring service
 * Monitors token lifecycle stages: launched, bonded, and migrated
 * Tracks real-time metrics including liquidity pool composition and health metrics
 */

import { TokenLifecycleInfo, TokenLifecycleEvent, LiquidityPool, TokenUpdate } from '@/types/token.types';

// Lifecycle stage configurations
const LIFECYCLE_STAGES = {
  launched: {
    name: 'Launched',
    description: 'Token contract deployed and initialized',
    weight: 0.2,
    milestones: ['Contract deployed', 'Initial liquidity added'],
  },
  bonded: {
    name: 'Bonded',
    description: 'Token reaches bonding curve threshold',
    weight: 0.3,
    milestones: ['Bonding curve reached', 'Migration preparation'],
  },
  migrated: {
    name: 'Migrated',
    description: 'Token migrated to DEX liquidity pool',
    weight: 0.3,
    milestones: ['Pool created', 'Trading enabled'],
  },
  'liquidity-added': {
    name: 'Liquidity Added',
    description: 'Additional liquidity added to pool',
    weight: 0.2,
    milestones: ['LP tokens burned', 'Pool rebalanced'],
  },
  delisted: {
    name: 'Delisted',
    description: 'Token removed from major exchanges',
    weight: 0.0,
    milestones: ['Market closure', 'Assets refunded'],
  },
};

// Pump.fun specific lifecycle thresholds
const PUMP_FUN_THRESHOLDS = {
  bonding: 75000000000, // ~75 SOL
  migration: 80000000000, // ~80 SOL
  finalization: 85000000000, // ~85 SOL
};

// Raydium specific lifecycle thresholds
const RAYDIUM_THRESHOLDS = {
  initialLiquidity: 5000000000, // ~5 SOL
  tradingEnabled: 10000000000, // ~10 SOL
  stability: 20000000000, // ~20 SOL
};

export class TokenLifecycleMonitor {
  private isRunning = false;
  private lifecycleData = new Map<string, TokenLifecycleInfo>();
  private subscribers = new Map<string, Set<(lifecycle: TokenLifecycleInfo) => void>>();
  private transactionSubscriptions = new Map<string, string>();
  private poolSubscriptions = new Map<string, string>();
  private monitoringInterval = 60000; // 1 minute

  constructor() {
    // Initialize monitoring for known tokens
    this.initializeMonitoring();
  }

  /**
   * Start lifecycle monitoring
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Token lifecycle monitor is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting token lifecycle monitor...');

    try {
      this.startPeriodicMonitoring();
      console.log('Token lifecycle monitor started successfully');
    } catch (error) {
      this.isRunning = false;
      console.error('Failed to start token lifecycle monitor:', error);
      throw error;
    }
  }

  /**
   * Stop lifecycle monitoring
   */
  public stop(): void {
    this.isRunning = false;
    console.log('Stopping token lifecycle monitor...');

    // Cancel all subscriptions
    this.cancelAllSubscriptions();
    console.log('Token lifecycle monitor stopped');
  }

  /**
   * Subscribe to lifecycle updates for a token
   */
  public subscribeToLifecycle(mint: string, callback: (lifecycle: TokenLifecycleInfo) => void): void {
    if (!this.subscribers.has(mint)) {
      this.subscribers.set(mint, new Set());
    }

    this.subscribers.get(mint)!.add(callback);

    // Send current lifecycle if available
    const currentLifecycle = this.lifecycleData.get(mint);
    if (currentLifecycle) {
      try {
        callback(currentLifecycle);
      } catch (error) {
        console.error(`Error sending lifecycle to subscriber for ${mint}:`, error);
      }
    }

    console.log(`Added lifecycle subscriber for ${mint}. Total subscribers: ${this.subscribers.get(mint)!.size}`);
  }

  /**
   * Unsubscribe from lifecycle updates for a token
   */
  public unsubscribeFromLifecycle(mint: string, callback: (lifecycle: TokenLifecycleInfo) => void): void {
    const subscribers = this.subscribers.get(mint);
    if (subscribers) {
      subscribers.delete(callback);

      if (subscribers.size === 0) {
        this.subscribers.delete(mint);
        // Optionally remove from monitoring
        // this.stopMonitoringToken(mint);
      }
    }

    console.log(`Removed lifecycle subscriber for ${mint}. Remaining subscribers: ${subscribers?.size || 0}`);
  }

  /**
   * Start monitoring a specific token
   */
  public startMonitoringToken(mint: string): void {
    try {
      this.subscribeToTokenTransactions(mint);
      this.subscribeToPoolEvents(mint);
      this.initializeTokenLifecycle(mint);
      console.log(`Started monitoring lifecycle for token ${mint}`);
    } catch (error) {
      console.error(`Failed to start monitoring token ${mint}:`, error);
    }
  }

  /**
   * Stop monitoring a specific token
   */
  public stopMonitoringToken(mint: string): void {
    this.unsubscribeFromTokenTransactions(mint);
    this.unsubscribeFromPoolEvents(mint);
    this.lifecycleData.delete(mint);
    console.log(`Stopped monitoring lifecycle for token ${mint}`);
  }

  /**
   * Get current lifecycle info for a token
   */
  public getLifecycleInfo(mint: string): TokenLifecycleInfo | null {
    return this.lifecycleData.get(mint) || null;
  }

  /**
   * Get all monitored tokens
   */
  public getMonitoredTokens(): string[] {
    return Array.from(this.lifecycleData.keys());
  }

  /**
   * Get lifecycle statistics
   */
  public getStatistics() {
    const tokens = Array.from(this.lifecycleData.values());
    const stageDistribution = tokens.reduce((acc, lifecycle) => {
      const stage = lifecycle.current;
      acc[stage] = (acc[stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      isRunning: this.isRunning,
      monitoredTokens: tokens.length,
      stageDistribution,
      averageProgress: tokens.length > 0
        ? tokens.reduce((sum, t) => sum + t.progress, 0) / tokens.length
        : 0,
      subscribers: Array.from(this.subscribers.values()).reduce((sum, set) => sum + set.size, 0),
    };
  }

  /**
   * Initialize monitoring for existing tokens
   */
  private initializeMonitoring(): void {
    // Load tokens from initial scan or database
    console.log('Initializing lifecycle monitoring...');
  }

  /**
   * Initialize token lifecycle data
   */
  private initializeTokenLifecycle(mint: string): void {
    if (!this.lifecycleData.has(mint)) {
      const lifecycle: TokenLifecycleInfo = {
        current: 'launched',
        stage: 1,
        totalStages: 4,
        progress: 25,
        estimatedCompletion: this.estimateCompletion('launched', mint),
        historicalStages: [
          {
            stage: 'launched',
            timestamp: new Date(),
            details: 'Token deployment detected',
          },
        ],
      };

      this.lifecycleData.set(mint, lifecycle);
      this.notifySubscribers(mint, lifecycle);
    }
  }

  /**
   * Start periodic monitoring
   */
  private startPeriodicMonitoring(): void {
    setInterval(() => {
      if (this.isRunning) {
        this.performPeriodicMonitoring();
      }
    }, this.monitoringInterval);
  }

  /**
   * Perform periodic monitoring tasks
   */
  private performPeriodicMonitoring(): void {
    try {
      const monitoredTokens = this.getMonitoredTokens();

      // Check lifecycle progression for each token
      monitoredTokens.forEach(mint => {
        try {
          this.checkLifecycleProgression(mint);
        } catch (error) {
          console.error(`Error checking lifecycle for ${mint}:`, error);
        }
      });

      // Clean up old data if needed
      this.cleanupOldData();
    } catch (error) {
      console.error('Periodic lifecycle monitoring failed:', error);
    }
  }

  /**
   * Check lifecycle progression for a token
   */
  private async checkLifecycleProgression(mint: string): Promise<void> {
    try {
      const currentLifecycle = this.lifecycleData.get(mint);
      if (!currentLifecycle) return;

      // Fetch current token metrics and events
      const [currentMetrics, recentEvents] = await Promise.all([
        this.fetchCurrentMetrics(mint),
        this.fetchRecentEvents(mint),
      ]);

      // Determine if lifecycle has progressed
      const newStage = this.determineNextStage(currentLifecycle, currentMetrics, recentEvents);

      if (newStage && newStage !== currentLifecycle.current) {
        await this.advanceLifecycle(mint, newStage, currentMetrics, recentEvents);
      } else {
        // Update progress within current stage
        this.updateProgress(mint, currentLifecycle, currentMetrics);
      }
    } catch (error) {
      console.error(`Failed to check lifecycle progression for ${mint}:`, error);
    }
  }

  /**
   * Determine next lifecycle stage
   */
  private determineNextStage(
    currentLifecycle: TokenLifecycleInfo,
    metrics: any,
    events: any[]
  ): TokenLifecycleEvent['stage'] | null {
    const currentStage = currentLifecycle.current;
    const tokenMetrics = this.extractRelevantMetrics(metrics);

    switch (currentStage) {
      case 'launched':
        // Check for bonding curve completion
        if (this.hasReachedBondingThreshold(tokenMetrics)) {
          return 'bonded';
        }
        // Check for direct migration (some platforms skip bonding)
        if (this.hasMigrated(tokenMetrics)) {
          return 'migrated';
        }
        break;

      case 'bonded':
        // Check for migration to DEX
        if (this.hasMigrated(tokenMetrics)) {
          return 'migrated';
        }
        // Check for additional liquidity events
        if (this.hasLiquidityAdded(events)) {
          return 'liquidity-added';
        }
        break;

      case 'migrated':
        // Check for additional liquidity events
        if (this.hasLiquidityAdded(events)) {
          return 'liquidity-added';
        }
        // Check for delisting
        if (this.hasBeenDelisted(metrics, events)) {
          return 'delisted';
        }
        break;

      case 'liquidity-added':
        // Check for delisting
        if (this.hasBeenDelisted(metrics, events)) {
          return 'delisted';
        }
        break;

      case 'delisted':
        // No further progression from delisted
        break;
    }

    return null;
  }

  /**
   * Check if token has reached bonding threshold
   */
  private hasReachedBondingThreshold(metrics: any): boolean {
    // Use platform-specific thresholds
    if (metrics.launchpad === 'pump-fun') {
      return metrics.supply >= PUMP_FUN_THRESHOLDS.bonding;
    } else if (metrics.launchpad === 'raydium') {
      return metrics.supply >= RAYDIUM_THRESHOLDS.tradingEnabled;
    }

    // Generic threshold check
    return metrics.marketCap > 10000; // $10k market cap
  }

  /**
   * Check if token has migrated to DEX
   */
  private hasMigrated(metrics: any): boolean {
    return metrics.pools && metrics.pools.length > 0;
  }

  /**
   * Check if liquidity has been added
   */
  private hasLiquidityAdded(events: any[]): boolean {
    return events.some(event =>
      event.type === 'liquidity_added' || event.type === 'lp_tokens_burned'
    );
  }

  /**
   * Check if token has been delisted
   */
  private hasBeenDelisted(metrics: any, events: any[]): boolean {
    return (
      metrics.isDelisted ||
      events.some(event => event.type === 'delisting') ||
      (metrics.liquidity < 100 && metrics.volume24h < 1000) // Low liquidity and volume
    );
  }

  /**
   * Extract relevant metrics from API response
   */
  private extractRelevantMetrics(metrics: any): any {
    return {
      supply: metrics.supply || 0,
      marketCap: metrics.marketCap || 0,
      liquidity: metrics.liquidity || 0,
      volume24h: metrics.volume24h || 0,
      pools: metrics.pools || [],
      launchpad: metrics.launchpad || 'unknown',
    };
  }

  /**
   * Advance token lifecycle to next stage
   */
  private async advanceLifecycle(
    mint: string,
    newStage: TokenLifecycleEvent['stage'],
    metrics: any,
    events: any[]
  ): Promise<void> {
    try {
      const currentLifecycle = this.lifecycleData.get(mint)!;
      const stageInfo = LIFECYCLE_STAGES[newStage];

      const newLifecycle: TokenLifecycleInfo = {
        current: newStage,
        stage: currentLifecycle.stage + 1,
        totalStages: currentLifecycle.totalStages,
        progress: this.calculateStageProgress(newStage, metrics, events),
        estimatedCompletion: this.estimateCompletion(newStage, mint),
        historicalStages: [
          ...currentLifecycle.historicalStages,
          {
            stage: newStage,
            timestamp: new Date(),
            details: stageInfo.description,
            transaction: this.findRelatedTransaction(events, newStage),
          },
        ],
      };

      this.lifecycleData.set(mint, newLifecycle);
      this.notifySubscribers(mint, newLifecycle);

      // Trigger stage-specific actions
      await this.handleStageTransition(mint, newStage, newLifecycle);

      console.log(`Advanced ${mint} lifecycle to ${newStage} (progress: ${newLifecycle.progress}%)`);
    } catch (error) {
      console.error(`Failed to advance lifecycle for ${mint}:`, error);
      throw error;
    }
  }

  /**
   * Update progress within current stage
   */
  private updateProgress(mint: string, currentLifecycle: TokenLifecycleInfo, metrics: any): void {
    const newProgress = this.calculateStageProgress(currentLifecycle.current, metrics, []);

    if (Math.abs(newProgress - currentLifecycle.progress) > 1) { // Only update if significant change
      const updatedLifecycle = {
        ...currentLifecycle,
        progress: newProgress,
      };

      this.lifecycleData.set(mint, updatedLifecycle);
      this.notifySubscribers(mint, updatedLifecycle);
    }
  }

  /**
   * Calculate stage progress (0-100)
   */
  private calculateStageProgress(stage: TokenLifecycleEvent['stage'], metrics: any, events: any[]): number {
    switch (stage) {
      case 'launched':
        // Progress based on supply/market cap growth
        if (metrics.launchpad === 'pump-fun') {
          const progress = ((metrics.supply - 0) / PUMP_FUN_THRESHOLDS.migration) * 100;
          return Math.min(100, Math.max(0, progress));
        } else {
          const progress = (metrics.marketCap / 100000) * 100; // Progress to $100k market cap
          return Math.min(100, Math.max(0, progress));
        }

      case 'bonded':
        // Progress based on migration readiness
        if (metrics.launchpad === 'pump-fun') {
          const progress = ((metrics.supply - PUMP_FUN_THRESHOLDS.bonding) / (PUMP_FUN_THRESHOLDS.migration - PUMP_FUN_THRESHOLDS.bonding)) * 100;
          return Math.min(100, Math.max(0, progress));
        } else {
          const progress = (metrics.liquidity / RAYDIUM_THRESHOLDS.stability) * 100;
          return Math.min(100, Math.max(0, progress));
        }

      case 'migrated':
        // Progress based on trading volume and liquidity
        const volumeScore = Math.min(100, (metrics.volume24h / 50000) * 100); // $50k daily volume
        const liquidityScore = Math.min(100, (metrics.liquidity / 50000) * 100); // $50k liquidity
        return (volumeScore + liquidityScore) / 2;

      case 'liquidity-added':
        // Progress based on stability
        return Math.min(100, Math.max(0, (metrics.liquidity / 100000) * 100)); // $100k+ liquidity

      case 'delisted':
        return 100; // Delisted is final stage

      default:
        return 0;
    }
  }

  /**
   * Estimate completion time for a stage
   */
  private estimateCompletion(stage: TokenLifecycleEvent['stage'], mint: string): Date | undefined {
    // This would use historical data to estimate completion
    // For now, return undefined (no estimate)
    return undefined;
  }

  /**
   * Find related transaction for stage change
   */
  private findRelatedTransaction(events: any[], stage: TokenLifecycleEvent['stage']): string | undefined {
    const eventTypes = {
      launched: 'token_created',
      bonded: 'bonding_complete',
      migrated: 'pool_created',
      'liquidity-added': 'liquidity_added',
      delisted: 'token_delisted',
    };

    const targetType = eventTypes[stage];
    const relatedEvent = events.find(event => event.type === targetType);
    return relatedEvent?.transaction;
  }

  /**
   * Handle stage transition (trigger events, notifications, etc.)
   */
  private async handleStageTransition(mint: string, newStage: TokenLifecycleEvent['stage'], lifecycle: TokenLifecycleInfo): Promise<void> {
    // Trigger stage-specific actions
    switch (newStage) {
      case 'bonded':
        await this.handleBondingComplete(mint, lifecycle);
        break;
      case 'migrated':
        await this.handleMigrationComplete(mint, lifecycle);
        break;
      case 'liquidity-added':
        await this.handleLiquidityAdded(mint, lifecycle);
        break;
      case 'delisted':
        await this.handleDelisting(mint, lifecycle);
        break;
    }
  }

  /**
   * Handle bonding curve completion
   */
  private async handleBondingComplete(mint: string, lifecycle: TokenLifecycleInfo): Promise<void> {
    console.log(`Bonding curve complete for ${mint}`);
    // Trigger alerts, notifications, etc.
  }

  /**
   * Handle migration completion
   */
  private async handleMigrationComplete(mint: string, lifecycle: TokenLifecycleInfo): Promise<void> {
    console.log(`Migration complete for ${mint}`);
    // Update pool data, enable trading alerts, etc.
  }

  /**
   * Handle additional liquidity
   */
  private async handleLiquidityAdded(mint: string, lifecycle: TokenLifecycleInfo): Promise<void> {
    console.log(`Additional liquidity added for ${mint}`);
    // Update liquidity metrics, notify users, etc.
  }

  /**
   * Handle token delisting
   */
  private async handleDelisting(mint: string, lifecycle: TokenLifecycleInfo): Promise<void> {
    console.log(`Token delisted: ${mint}`);
    // Remove from active monitoring, notify users, etc.
  }

  /**
   * Subscribe to token transaction events
   */
  private subscribeToTokenTransactions(mint: string): void {
    // Implementation would subscribe to Solana RPC logs or WebSocket
    console.log(`Subscribed to transactions for ${mint}`);
  }

  /**
   * Unsubscribe from token transaction events
   */
  private unsubscribeFromTokenTransactions(mint: string): void {
    // Implementation would cancel subscription
    console.log(`Unsubscribed from transactions for ${mint}`);
  }

  /**
   * Subscribe to pool events
   */
  private subscribeToPoolEvents(mint: string): void {
    // Implementation would subscribe to DEX pool events
    console.log(`Subscribed to pool events for ${mint}`);
  }

  /**
   * Unsubscribe from pool events
   */
  private unsubscribeFromPoolEvents(mint: string): void {
    // Implementation would cancel subscription
    console.log(`Unsubscribed from pool events for ${mint}`);
  }

  /**
   * Fetch current token metrics
   */
  private async fetchCurrentMetrics(mint: string): Promise<any> {
    // Implementation would fetch from metrics API
    return {};
  }

  /**
   * Fetch recent events for token
   */
  private async fetchRecentEvents(mint: string): Promise<any[]> {
    // Implementation would fetch from event database
    return [];
  }

  /**
   * Notify subscribers of lifecycle updates
   */
  private notifySubscribers(mint: string, lifecycle: TokenLifecycleInfo): void {
    const subscribers = this.subscribers.get(mint);
    if (!subscribers) return;

    subscribers.forEach(callback => {
      try {
        callback(lifecycle);
      } catch (error) {
        console.error(`Error notifying lifecycle subscriber for ${mint}:`, error);
      }
    });
  }

  /**
   * Cancel all subscriptions
   */
  private cancelAllSubscriptions(): void {
    this.transactionSubscriptions.clear();
    this.poolSubscriptions.clear();
    console.log('Cancelled all subscriptions');
  }

  /**
   * Clean up old data
   */
  private cleanupOldData(): void {
    // Remove lifecycle data for tokens that haven't been updated recently
    const cutoffTime = Date.now() - 24 * 60 * 60 * 1000; // 24 hours

    for (const [mint, lifecycle] of this.lifecycleData.entries()) {
      if (lifecycle.lastUpdated && new Date(lifecycle.lastUpdated).getTime() < cutoffTime) {
        this.stopMonitoringToken(mint);
      }
    }
  }
}

// Singleton instance
export const tokenLifecycleMonitor = new TokenLifecycleMonitor();