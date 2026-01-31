
export enum MarketRegime {
  COMPRESSION = 'COMPRESSION',
  EXPANSION = 'EXPANSION',
  TRANSITION = 'TRANSITION'
}

export enum RiskState {
  ON = 'RISK-ON',
  OFF = 'RISK-OFF',
  MIXED = 'MIXED'
}

export enum PolicyStance {
  TIGHTENING = 'TIGHTENING',
  EASING = 'EASING',
  NEUTRAL = 'NEUTRAL'
}

export type TimeFrame = '1M' | '5M' | '1H' | '1D';

export type AppView = 'dashboard' | 'markets' | 'accounts' | 'analytics' | 'automation' | 'planning';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface IntelligenceInsight {
  id: string;
  text: string;
  sources: GroundingSource[];
  isPro?: boolean;
}

export interface InstitutionalAnomaly {
  id: string;
  type: 'DARK_POOL_BLOCK' | 'ALGO_TWAP_DETECTION' | 'SKEW_SHIFT' | 'GAMMA_TRAP';
  symbol: string;
  intensity: number;
  intent: 'ACCUMULATION' | 'DISTRIBUTION' | 'LIQUIDITY_GRAB' | 'HEDGING';
  timestamp: number;
}

export interface PendingIssue {
  id: string;
  title: string;
  description: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  status: 'PENDING' | 'RESOLVING' | 'RESOLVED';
  autoResponse?: string;
}

export interface DepthLevel {
  price: number;
  size: number;
  type: 'BID' | 'ASK';
}

export interface MarketSentiment {
  score: number; // 0 (Extreme Fear) to 100 (Extreme Greed)
  label: string;
  stressLevel: number; // 0 to 100
}

export interface AssetData {
  id: string;
  symbol: string;
  price: number;
  change: number;
  volatility: number;
  liquidityScore: number;
  dominantPlayer: 'Dealer' | 'Real Money' | 'Leveraged' | 'Retail' | 'Central Bank';
  pressure: 'Absorption' | 'Increasing' | 'No Edge' | 'Exhaustion';
  importance: number;
}

export interface MarketState {
  regime: MarketRegime;
  risk: RiskState;
  policy: PolicyStance;
  timestamp: number;
  assets: AssetData[];
  anomalies?: InstitutionalAnomaly[];
  systemQuality: number;
  latency?: number; // ms
  sentiment?: MarketSentiment;
  pendingIssues?: PendingIssue[];
}

export interface AccountSummary {
  totalBalance: number;
  dailyPL: number;
  dailyPLPercent: number;
  openExposure: number;
  availableCash: number;
  equityCurve: { date: string; value: number }[];
}

export interface TradingBot {
  id: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'WARNING';
  strategy: string;
  riskCap: string;
  pnl: number;
  logicDescription: string;
}

export interface ForecastScenario {
  label: string;
  upside: number;
  downside: number;
  confidence: number;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  status: string;
}

export interface CalendarEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: 'LOW' | 'MEDIUM' | 'HIGH';
  previous?: string;
  forecast?: string;
}

export interface NewsItem {
  id: string;
  time: string;
  headline: string;
  source: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  time: number;
}
