/**
 * Comprehensive token types for Solana trading intelligence platform
 * These types define the structure for token data, scanning, analysis, and intelligence
 */

// Basic token information
export interface TokenInfo {
  mint: string;
  name: string;
  symbol: string;
  decimals: number;
  logoURI?: string;
  description?: string;
  website?: string;
  twitter?: string;
  telegram?: string;
  discord?: string;
  creators: TokenCreator[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TokenCreator {
  address: string;
  share: number;
  verified: boolean;
}

// Launchpad information
export interface LaunchpadInfo {
  id: string;
  name: string;
  type: 'pump-fun' | 'raydium' | 'orca' | 'meteora' | 'jupiter';
  website: string;
  isActive: boolean;
  minLiquidity: number;
  supportedTokens: string[];
}

// Token lifecycle stages
export type TokenLifecycle = 'launched' | 'bonded' | 'migrated' | 'liquidity-added' | 'delisted';

export interface TokenLifecycleInfo {
  current: TokenLifecycle;
  stage: number;
  totalStages: number;
  progress: number; // 0-100
  estimatedCompletion?: Date;
  historicalStages: TokenLifecycleEvent[];
}

export interface TokenLifecycleEvent {
  stage: TokenLifecycle;
  timestamp: Date;
  transaction?: string;
  details: string;
  blockHeight?: number;
}

// Real-time market metrics
export interface TokenMetrics {
  mint: string;
  price: number;
  priceChange1h: number;
  priceChange4h: number;
  priceChange24h: number;
  volume1h: number;
  volume4h: number;
  volume24h: number;
  marketCap: number;
  fullyDilutedValuation: number;
  circulatingSupply: number;
  totalSupply: number;
  liquidity: TokenLiquidity;
  holders: TokenHolders;
  lastUpdated: Date;
}

export interface TokenLiquidity {
  total: number;
  solReserve: number;
  tokenReserve: number;
  pools: LiquidityPool[];
  health: number; // 0-100 score
  isLocked: boolean;
  lockDuration?: number; // in days
}

export interface LiquidityPool {
  address: string;
  dex: string;
  tokenA: string;
  tokenB: string;
  balanceA: number;
  balanceB: number;
  apr: number;
  fee: number;
  createdAt: Date;
}

export interface TokenHolders {
  total: number;
  unique: number;
  topHolders: TokenHolder[];
  concentration: number; // percentage held by top 10 wallets
  smartWallets: number;
  smartWalletBalance: number;
}

export interface TokenHolder {
  address: string;
  balance: number;
  percentage: number;
  isSmartWallet: boolean;
  reputation?: WalletReputation;
  firstSeen: Date;
  lastActive: Date;
}

// Social signals and analytics
export interface SocialSignals {
  twitter: TwitterSignals;
  reddit: RedditSignals;
  telegram: TelegramSignals;
  discord: DiscordSignals;
  overallSentiment: number; // -1 to 1
  mentions24h: number;
  sentimentScore: number;
  kolsFollowing: string[];
}

export interface TwitterSignals {
  mentions: number;
  followers: number;
  tweets24h: number;
  sentiment: number;
  topMentions: TwitterMention[];
  trending: boolean;
  hashtags: string[];
}

export interface TwitterMention {
  username: string;
  tweetId: string;
  text: string;
  sentiment: number;
  timestamp: Date;
  isKOL: boolean;
  followers: number;
}

export interface RedditSignals {
  mentions: number;
  upvotes: number;
  comments: number;
  sentiment: number;
  subreddits: RedditSubreddit[];
}

export interface RedditSubreddit {
  name: string;
  mentions: number;
  upvotes: number;
  sentiment: number;
}

export interface TelegramSignals {
  members: number;
  messages24h: number;
  activeUsers: number;
  sentiment: number;
}

export interface DiscordSignals {
  members: number;
  onlineMembers: number;
  messages24h: number;
  channels: DiscordChannel[];
}

export interface DiscordChannel {
  name: string;
  members: number;
  messages24h: number;
}

// Security and risk assessment
export interface TokenSecurity {
  score: number; // 0-100
  risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  flags: SecurityFlag[];
  audit: TokenAudit;
  contractVerification: ContractVerification;
  liquidityLock: LiquidityLockInfo;
}

export interface SecurityFlag {
  type: SecurityFlagType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  detectedAt: Date;
  confidence: number; // 0-1
}

export type SecurityFlagType =
  | 'HOLDER_CONCENTRATION'
  | 'LOW_LIQUIDITY'
  | 'UNVERIFIED_CONTRACT'
  | 'HONEY_POT'
  | 'RUG_PULL_PATTERN'
  | 'DEVELOPER_DISTRIBUTION'
  | 'SOCIAL_FAKE'
  | 'VOLUME_MANIPULATION';

export interface TokenAudit {
  audited: boolean;
  auditor: string;
  auditDate: Date;
  score: number;
  issues: AuditIssue[];
}

export interface AuditIssue {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  recommendation: string;
}

export interface ContractVerification {
  verified: boolean;
  sourceCode: boolean;
  verifiedAt?: Date;
  verifier: string;
}

export interface LiquidityLockInfo {
  locked: boolean;
  lockerAddress: string;
  amount: number;
  duration: number; // in days
  unlockDate?: Date;
  locker: string;
}

// Trading and technical indicators
export interface TokenTechnicals {
  rsi: number;
  movingAverages: MovingAverages;
  bollingerBands: BollingerBands;
  macd: MACD;
  volumeProfile: VolumeProfile;
  support: number[];
  resistance: number[];
}

export interface MovingAverages {
  sma5: number;
  sma10: number;
  sma20: number;
  sma50: number;
  ema5: number;
  ema10: number;
  ema20: number;
  ema50: number;
}

export interface BollingerBands {
  upper: number;
  middle: number;
  lower: number;
  width: number;
}

export interface MACD {
  macd: number;
  signal: number;
  histogram: number;
}

export interface VolumeProfile {
  buyVolume: number;
  sellVolume: number;
  totalVolume: number;
  buySellRatio: number;
  largeOrders: LargeOrder[];
}

export interface LargeOrder {
  size: number;
  type: 'BUY' | 'SELL';
  timestamp: Date;
  price: number;
}

// AI Intelligence and scoring
export interface Zer0Score {
  overall: number;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  factors: ScoreFactor[];
  opportunityScore: number;
  riskScore: number;
  recommendation: string;
  lastUpdated: Date;
}

export interface ScoreFactor {
  name: string;
  value: number;
  weight: number;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  description: string;
}

// Token discovery and filtering
export interface TokenDiscovery {
  id: string;
  token: TokenInfo;
  metrics: TokenMetrics;
  security: TokenSecurity;
  socials: SocialSignals;
  technicals: TokenTechnicals;
  zer0Score: Zer0Score;
  lifecycle: TokenLifecycleInfo;
  discoveredAt: Date;
  source: LaunchpadInfo;
  tags: string[];
  alerts: TokenAlert[];
}

export interface TokenAlert {
  id: string;
  type: AlertType;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  data?: any;
}

export type AlertType =
  | 'PRICE_SPIKE'
  | 'VOLUME_SURGE'
  | 'LIQUIDITY_ADD'
  | 'LIQUIDITY_REMOVE'
  | 'HOLDER_CHANGE'
  | 'SOCIAL_MENTION'
  | 'SECURITY_ALERT'
  | 'TECHNICAL_SIGNAL';

// Filtering and search
export interface TokenFilter {
  search?: string;
  launchpads?: string[];
  minLiquidity?: number;
  maxLiquidity?: number;
  minVolume?: number;
  maxVolume?: number;
  minPrice?: number;
  maxPrice?: number;
  priceChangeRange?: [number, number];
  marketCapRange?: [number, number];
  riskLevels?: TokenRisk[];
  minZer0Score?: number;
  tags?: string[];
  discoveredAfter?: Date;
  discoveredBefore?: Date;
  excludeBlacklisted?: boolean;
  onlyWithAudits?: boolean;
}

export type TokenRisk = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TokenSearchResult {
  tokens: TokenDiscovery[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  filters: TokenFilter;
  sortField: string;
  sortDirection: 'asc' | 'desc';
}

// Real-time updates
export interface TokenUpdate {
  mint: string;
  type: UpdateType;
  timestamp: Date;
  data: any;
  source: string;
}

export type UpdateType =
  | 'PRICE_UPDATE'
  | 'VOLUME_UPDATE'
  | 'LIQUIDITY_UPDATE'
  | 'HOLDER_UPDATE'
  | 'SOCIAL_UPDATE'
  | 'LIFECYCLE_UPDATE'
  | 'SECURITY_UPDATE'
  | 'NEW_TOKEN';

// WebSocket and streaming
export interface TokenStream {
  tokenMint: string;
  events: TokenEvent[];
  connected: boolean;
  lastEvent?: Date;
}

export interface TokenEvent {
  type: string;
  timestamp: Date;
  data: any;
  signature?: string;
  slot?: number;
}

// Twitter detection specific types
export interface TwitterTokenDetection {
  tweetId: string;
  username: string;
  text: string;
  detectedAddresses: DetectedAddress[];
  sentiment: number;
  timestamp: Date;
  isKOL: boolean;
  followers: number;
  confidence: number;
}

export interface DetectedAddress {
  address: string;
  type: 'TOKEN_MINT' | 'TOKEN_PAIR' | 'UNKNOWN';
  confidence: number;
  context: string;
}

// Token translation (for Chinese tokens)
export interface TokenTranslation {
  mint: string;
  originalName: string;
  originalSymbol: string;
  translatedName: string;
  translatedSymbol: string;
  detectedLanguage: string;
  translationConfidence: number;
  translatedAt: Date;
}

// Configuration and settings
export interface ScannerConfig {
  enabledLaunchpads: string[];
  scanInterval: number; // in seconds
  maxTokensPerScan: number;
  filters: TokenFilter;
  alerts: AlertConfig;
  aiConfig: AIConfig;
}

export interface AlertConfig {
  priceThreshold: number;
  volumeThreshold: number;
  liquidityThreshold: number;
  holderThreshold: number;
  enableKOLAlerts: boolean;
  enableSecurityAlerts: boolean;
}

export interface AIConfig {
  enabled: boolean;
  modelEndpoint: string;
  analysisInterval: number;
  sentimentAnalysis: boolean;
  patternDetection: boolean;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
  requestId?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Error types
export interface TokenError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}