
import React, { useState, useEffect } from 'react';
import { 
  MarketState, MarketRegime, RiskState, PolicyStance, AssetData, 
  AppView, AccountSummary, TradingBot 
} from './types';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import DashboardHome from './components/DashboardHome';
import MarketsView from './components/MarketsView';
import AutomationView from './components/AutomationView';
import AccountsView from './components/AccountsView';
import PlanningView from './components/PlanningView';
import FullscreenChart from './components/FullscreenChart';
import RegimeBar from './components/RegimeBar';

const INITIAL_MARKET_STATE: MarketState = {
  regime: MarketRegime.COMPRESSION,
  risk: RiskState.MIXED,
  policy: PolicyStance.NEUTRAL,
  timestamp: Date.now(),
  systemQuality: 98,
  latency: 42,
  assets: [
    { id: '1', symbol: 'BTC/USD', price: 95420.50, change: 1.25, volatility: 45, liquidityScore: 82, dominantPlayer: 'Leveraged', pressure: 'Increasing', importance: 10 },
    { id: '2', symbol: 'XAU/USD', price: 2642.15, change: -0.42, volatility: 22, liquidityScore: 91, dominantPlayer: 'Central Bank', pressure: 'Absorption', importance: 8 },
    { id: '3', symbol: 'ES1!', price: 5942.75, change: 0.15, volatility: 12, liquidityScore: 98, dominantPlayer: 'Real Money', pressure: 'No Edge', importance: 9 },
    { id: '7', symbol: 'DXY', price: 106.42, change: 0.32, volatility: 8, liquidityScore: 99, dominantPlayer: 'Central Bank', pressure: 'Absorption', importance: 9 },
    { id: '4', symbol: 'USD/JPY', price: 154.21, change: 0.85, volatility: 35, liquidityScore: 78, dominantPlayer: 'Dealer', pressure: 'Increasing', importance: 7 },
    { id: '5', symbol: 'EUR/USD', price: 1.0542, change: -0.12, volatility: 18, liquidityScore: 95, dominantPlayer: 'Real Money', pressure: 'Absorption', importance: 6 },
    { id: '8', symbol: 'BXY', price: 126.85, change: -0.15, volatility: 10, liquidityScore: 92, dominantPlayer: 'Central Bank', pressure: 'No Edge', importance: 7 },
    { id: '6', symbol: 'NVDA', price: 142.15, change: 2.45, volatility: 62, liquidityScore: 88, dominantPlayer: 'Retail', pressure: 'Exhaustion', importance: 8 },
  ]
};

const INITIAL_ACCOUNT: AccountSummary = {
  totalBalance: 142850.42,
  dailyPL: 2450.12,
  dailyPLPercent: 1.74,
  openExposure: 42000.00,
  availableCash: 100850.42,
  equityCurve: [
    { date: '2024-05-01', value: 138000 },
    { date: '2024-05-02', value: 139500 },
    { date: '2024-05-03', value: 141000 },
    { date: '2024-05-04', value: 140200 },
    { date: '2024-05-05', value: 142850 },
  ]
};

const INITIAL_BOTS: TradingBot[] = [
  { id: 'b1', name: 'Alpha-Trend-5', status: 'ACTIVE', strategy: 'Mean Reversion H1', riskCap: '2% Equity', pnl: 450.20, logicDescription: 'If drawdown exceeds 5% of risk_cap, pause execution immediately.' },
  { id: 'b2', name: 'Gamma-Squeeze', status: 'WARNING', strategy: 'Institutional Skew', riskCap: '5% Equity', pnl: -120.10, logicDescription: 'If off-exchange skew shifts > 80% intensity, hedge delta by 1.4x.' },
];

const App: React.FC = () => {
  const [marketState, setMarketState] = useState<MarketState>(INITIAL_MARKET_STATE);
  const [account, setAccount] = useState<AccountSummary>(INITIAL_ACCOUNT);
  const [bots, setBots] = useState<TradingBot[]>(INITIAL_BOTS);
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [focusedAssetId, setFocusedAssetId] = useState<string | null>(null);

  useEffect(() => {
    // NFR: Keyboard Controller
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey) {
        switch (e.key) {
          case '1': setCurrentView('dashboard'); break;
          case '2': setCurrentView('markets'); break;
          case '3': setCurrentView('planning'); break;
          case '4': setCurrentView('accounts'); break;
          case '5': setCurrentView('automation'); break;
        }
      }
      if (e.key === 'Escape') setFocusedAssetId(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMarketState(prev => {
        const qualityDegraded = Math.random() > 0.95;
        return {
          ...prev,
          timestamp: Date.now(),
          systemQuality: qualityDegraded ? 65 : 98,
          latency: qualityDegraded ? 482 : Math.floor(Math.random() * 50) + 20,
          assets: prev.assets.map(a => ({
            ...a,
            price: a.price * (1 + (Math.random() - 0.5) * 0.0006),
            volatility: Math.min(100, Math.max(0, a.volatility + (Math.random() - 0.5) * 1)),
          })),
          regime: Math.random() > 0.99 ? 
            (prev.regime === MarketRegime.COMPRESSION ? MarketRegime.EXPANSION : MarketRegime.TRANSITION) : 
            prev.regime
        };
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const focusedAsset = marketState.assets.find(a => a.id === focusedAssetId);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardHome account={account} marketState={marketState} />;
      case 'markets': return <MarketsView marketState={marketState} onFocusAsset={setFocusedAssetId} />;
      case 'automation': return <AutomationView bots={bots} />;
      case 'accounts': return <AccountsView account={account} />;
      case 'planning': return <PlanningView />;
      default: return <DashboardHome account={account} marketState={marketState} />;
    }
  };

  return (
    <div className={`flex h-screen w-screen bg-[#09090b] text-[#e4e4e7] overflow-hidden select-none transition-all duration-1000 ${marketState.systemQuality < 70 ? 'border-4 border-amber-500/30' : ''}`}>
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar account={account} systemQuality={marketState.systemQuality} latency={marketState.latency} />
        <RegimeBar state={marketState} />
        
        {marketState.systemQuality < 70 && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-8 py-1.5 flex justify-between items-center animate-pulse">
            <span className="text-[10px] mono text-amber-500 font-bold uppercase tracking-widest">Caution: Information quality reduced [65% Confidence]</span>
            <span className="text-[8px] mono text-amber-600">Retrying feed sync... [Attempt 2/3]</span>
          </div>
        )}

        <main className="flex-1 overflow-hidden relative">
          {renderView()}
        </main>
      </div>

      {focusedAsset && (
        <FullscreenChart 
          asset={focusedAsset} 
          marketState={marketState}
          onClose={() => setFocusedAssetId(null)} 
        />
      )}
    </div>
  );
};

export default App;
