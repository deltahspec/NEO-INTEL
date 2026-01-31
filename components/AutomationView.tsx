
import React from 'react';
import { TradingBot } from '../types';

interface AutomationViewProps {
  bots: TradingBot[];
}

const AutomationView: React.FC<AutomationViewProps> = ({ bots }) => {
  return (
    <div className="p-8 h-full flex flex-col gap-8 overflow-y-auto scrollbar-hide">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black mono text-zinc-100 uppercase tracking-tighter">Strategic Automation</h2>
          <p className="text-[10px] mono text-zinc-500 mt-1 uppercase">Autonomous agent execution & risk management</p>
        </div>
        <button className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold mono text-[10px] rounded-sm shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all uppercase">Deploy New Agent</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bots.map(bot => (
          <div key={bot.id} className="bg-zinc-900/40 border border-zinc-800 p-6 rounded relative overflow-hidden group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${bot.status === 'ACTIVE' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-amber-500 shadow-[0_0_8px_#f59e0b]'}`}></div>
                <h3 className="text-xs font-bold mono text-zinc-200 uppercase">{bot.name}</h3>
              </div>
              <span className="text-[9px] mono font-bold text-zinc-600 border border-zinc-800 px-1.5 py-0.5 rounded-sm">{bot.status}</span>
            </div>

            <div className="space-y-4 mb-8">
              <div>
                <span className="text-[8px] mono text-zinc-500 uppercase tracking-widest">Core Strategy</span>
                <div className="text-[10px] font-bold text-zinc-300">{bot.strategy}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[8px] mono text-zinc-500 uppercase tracking-widest">Risk Exposure</span>
                  <div className="text-[10px] font-bold text-zinc-300">{bot.riskCap}</div>
                </div>
                <div>
                  <span className="text-[8px] mono text-zinc-500 uppercase tracking-widest">Session P&L</span>
                  <div className={`text-[10px] font-bold ${bot.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {bot.pnl >= 0 ? '+' : ''}${Math.abs(bot.pnl).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 relative z-10">
              <button className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold mono text-[9px] uppercase rounded-sm border border-zinc-700 transition-all">Configure</button>
              <button className="flex-1 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-500 font-bold mono text-[9px] uppercase rounded-sm border border-red-900/50 transition-all shadow-[0_0_10px_rgba(239,68,68,0.1)]">Kill Switch</button>
            </div>

            {/* Plain-English logic preview */}
            <div className="mt-6 pt-4 border-t border-zinc-800/50">
               <span className="text-[8px] mono text-zinc-500 uppercase block mb-1">Human Logic Mapping:</span>
               <span className="text-[9px] mono text-zinc-400 italic">"{bot.logicDescription}"</span>
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          </div>
        ))}
      </div>

      <div className="flex-1 bg-zinc-900/20 border border-zinc-800/50 rounded p-8 flex flex-col">
        <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6 border-b border-zinc-800 pb-2">Central Automation Logs</h3>
        <div className="flex-1 font-mono text-[10px] text-zinc-600 overflow-y-auto space-y-2 scrollbar-hide">
          <div className="flex gap-4"><span className="text-zinc-800">[14:22:01]</span> <span className="text-zinc-400">AGENT_ALPHA_TREND_5:</span> EXECUTED SELL ORDER EUR/USD @ 1.0542 - SIZE 5.0 LOTS</div>
          <div className="flex gap-4"><span className="text-zinc-800">[14:15:42]</span> <span className="text-amber-600">AGENT_GAMMA_SQUEEZE:</span> WARNING - HIGH SKEW DETECTED. ADJUSTING HEDGE RATIO TO 1.4X</div>
          <div className="flex gap-4"><span className="text-zinc-800">[14:00:00]</span> <span className="text-cyan-600">CORE_SYSTEM:</span> SYNCING WITH TOKYO_INSTITUTIONAL_FEED_04</div>
          <div className="flex gap-4"><span className="text-zinc-800">[13:45:10]</span> <span className="text-green-600">AGENT_ALPHA_TREND_5:</span> TAKE PROFIT HIT BTC/USD +1.2% ($450.20)</div>
        </div>
      </div>
    </div>
  );
};

export default AutomationView;
