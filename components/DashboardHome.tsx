
import React from 'react';
import { AccountSummary, MarketState } from '../types';
import IntelligenceFeed from './IntelligenceFeed';
import EconomicCalendar from './EconomicCalendar';
import LiveNewsFeed from './LiveNewsFeed';
import CommandCockpit from './CommandCockpit';
import ResponseMonitor from './ResponseMonitor';

interface DashboardHomeProps {
  account: AccountSummary;
  marketState: MarketState;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ account, marketState }) => {
  return (
    <div className="p-8 h-full flex flex-col gap-8 overflow-y-auto scrollbar-hide">
      {/* Row 1: Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0">
        <KPICard 
          label="Settled Liquidity" 
          value={`$${account.totalBalance.toLocaleString()}`} 
          trend={+2.4} 
          trendLabel="24H DELTA"
        />
        <KPICard 
          label="Realized Terminal P&L" 
          value={`+$${account.dailyPL.toLocaleString()}`} 
          trend={+1.74} 
          trendColor="text-green-500"
        />
        <KPICard 
          label="Net Exposure Vector" 
          value={`$${account.openExposure.toLocaleString()}`} 
          subValue={`${((account.openExposure / account.totalBalance) * 100).toFixed(1)}% OF EQUITY`}
        />
        <KPICard 
          label="Execution Core" 
          value="STABLE" 
          status="READY"
          statusColor="text-cyan-400"
        />
      </div>

      {/* Row 2: Visual Anchors & Intelligent Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[420px] shrink-0">
        <div className="lg:col-span-2">
          <CommandCockpit state={marketState} />
        </div>
        <ResponseMonitor state={marketState} />
      </div>

      {/* Row 3: Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[420px] shrink-0">
        <div className="lg:col-span-2 bg-[#0a0a0c] border border-zinc-900 rounded p-8 flex flex-col relative overflow-hidden group hover:border-zinc-700 transition-all">
          <div className="flex justify-between items-center mb-10 z-10">
            <h3 className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.25em]">Equity Growth Curve [Pro-Tier]</h3>
            <div className="flex bg-[#050505] p-1 rounded border border-zinc-800">
              {['1D', '1W', '1M', 'YTD'].map(tf => (
                <button key={tf} className={`px-5 py-1.5 text-[10px] mono font-black rounded-sm transition-all ${tf === '1M' ? 'bg-zinc-800 text-zinc-100 shadow-inner' : 'text-zinc-600 hover:text-zinc-400'}`}>{tf}</button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 flex items-end gap-3 px-2 pb-6 z-10">
            {account.equityCurve.map((point, i) => (
              <div key={i} className="flex-1 group/bar relative flex flex-col items-center gap-3">
                <div 
                  className="w-full bg-cyan-500/10 border-t-2 border-cyan-500/40 group-hover/bar:bg-cyan-500/30 group-hover/bar:border-cyan-400 transition-all cursor-crosshair" 
                  style={{ height: `${(point.value / 145000) * 100}%` }}
                ></div>
                <span className="text-[9px] mono text-zinc-700 font-bold uppercase">{point.date.split('-').slice(1).join('/')}</span>
                <div className="absolute -top-10 bg-[#050505] text-[9px] mono px-2 py-1 border border-zinc-800 opacity-0 group-hover/bar:opacity-100 transition-all translate-y-2 group-hover/bar:translate-y-0 text-cyan-400 font-black">
                  ${point.value.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <div className="absolute inset-0 pointer-events-none opacity-20 scanline"></div>
        </div>

        <EconomicCalendar />
      </div>

      {/* Row 4: Live Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-[450px]">
        <div className="lg:col-span-2">
          <LiveNewsFeed />
        </div>
        <div className="bg-[#050505] border border-zinc-900 rounded overflow-hidden flex flex-col">
          <IntelligenceFeed state={marketState} />
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ label, value, trend, trendLabel, subValue, status, statusColor, trendColor }: any) => (
  <div className="bg-[#0a0a0c] border border-zinc-900 p-6 rounded-sm hover:border-zinc-700 transition-all duration-300 group cursor-default">
    <span className="text-[10px] mono text-zinc-600 font-black uppercase tracking-[0.2em]">{label}</span>
    <div className="mt-4 flex items-baseline justify-between">
      <span className={`text-2xl font-black mono text-zinc-100 glow-cyan ${statusColor}`}>{value}</span>
      {trend && (
        <div className="flex flex-col items-end">
          <span className={`text-[11px] mono font-black ${trendColor || (trend >= 0 ? 'text-green-500' : 'text-red-500')}`}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
          {trendLabel && <span className="text-[8px] mono text-zinc-700 font-bold uppercase mt-1">{trendLabel}</span>}
        </div>
      )}
      {status && (
        <span className={`text-[10px] mono font-black px-2 py-1 border rounded-sm ${statusColor} bg-[#050505] shadow-lg`}>{status}</span>
      )}
    </div>
    {subValue && <div className="mt-2 text-[9px] mono text-zinc-700 font-bold uppercase tracking-widest">{subValue}</div>}
  </div>
);

export default DashboardHome;
