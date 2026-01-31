
import React, { useEffect, useState } from 'react';
import { AccountSummary } from '../types';
import { checkRateLimit } from '../services/geminiService';

interface TopBarProps {
  account: AccountSummary;
  systemQuality?: number;
  latency?: number;
}

const TopBar: React.FC<TopBarProps> = ({ account, systemQuality = 98, latency = 0 }) => {
  const [isLimited, setIsLimited] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsLimited(checkRateLimit());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const healthStatus = isLimited ? 'QUOTA_RECOVERY' : (systemQuality < 70 ? 'DEGRADED_FLOW' : 'INSTITUTIONAL_CORE');
  const statusColor = isLimited ? 'text-amber-500' : (systemQuality < 70 ? 'text-amber-500' : 'text-zinc-300');
  const dotColor = isLimited ? 'bg-amber-500' : (systemQuality < 70 ? 'bg-amber-500' : 'bg-green-500');

  return (
    <header className="h-16 border-b border-[#27272a] bg-[#09090b] flex items-center px-8 justify-between z-40">
      <div className="flex items-center gap-12">
        <div className="flex flex-col">
          <span className="text-[10px] mono text-zinc-500 font-bold uppercase tracking-widest">Net Worth Snapshot</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black mono text-zinc-100">${account.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            <span className="text-[10px] mono font-bold text-green-500">+{account.dailyPLPercent}% Today</span>
          </div>
        </div>

        <div className="h-8 w-px bg-zinc-800"></div>

        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 gap-3 cursor-pointer hover:border-zinc-700 transition-all">
          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isLimited || systemQuality < 70 ? 'border-amber-500/50' : 'border-green-500/50'}`}>
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${dotColor}`}></div>
          </div>
          <div className="flex flex-col">
            <span className={`text-[9px] mono font-bold uppercase tracking-widest ${statusColor}`}>
              {healthStatus}
            </span>
            <span className="text-[7px] mono text-zinc-600 uppercase">Latency: {isLimited ? 'N/A' : `${latency}ms`}</span>
          </div>
          <svg className="w-3 h-3 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden xl:flex items-center gap-4 text-[8px] mono text-zinc-600 uppercase">
           <div className="flex items-center gap-1">
             <span className={`w-1 h-1 rounded-full ${isLimited ? 'bg-zinc-800' : 'bg-cyan-500'}`}></span>
             API_HEARTBEAT
           </div>
           <div className="flex items-center gap-1">
             <span className="w-1 h-1 bg-zinc-800 rounded-full"></span>
             NTP_SYNCED
           </div>
        </div>

        <button className="relative p-2 text-zinc-500 hover:text-zinc-200 transition-colors group">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          <span className={`absolute top-1 right-1 w-2 h-2 rounded-full border-2 border-[#09090b] ${isLimited ? 'bg-amber-500 animate-ping' : (systemQuality < 70 ? 'bg-amber-500' : 'bg-red-500 opacity-0 group-hover:opacity-100')}`}></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
          <div className="flex flex-col items-end">
            <span className="text-[10px] mono font-bold text-zinc-200">SR_TRADER_01</span>
            <span className="text-[8px] mono text-zinc-600 uppercase">Pro Access</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
            <div className="w-full h-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
              <span className="text-[10px] mono font-bold text-cyan-400">SR</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
