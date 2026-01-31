
import React, { useEffect, useState, useRef } from 'react';
import { MarketState, PendingIssue } from '../types';
import { resolvePendingIssue, checkRateLimit } from '../services/geminiService';
import { COLORS } from '../constants';

interface ResponseMonitorProps {
  state: MarketState;
}

const ResponseMonitor: React.FC<ResponseMonitorProps> = ({ state }) => {
  const [issues, setIssues] = useState<PendingIssue[]>([
    { id: 'i1', title: 'Delta Skew Alert', description: 'Institutional sell-side imbalance detected in EUR/USD.', severity: 'WARNING', status: 'PENDING' },
    { id: 'i2', title: 'Liquidity Void', description: 'Price approaching 2SD exhaustion zone on BTC/USD.', severity: 'CRITICAL', status: 'PENDING' }
  ]);
  
  const isProcessing = useRef(false);

  useEffect(() => {
    const processOneIssue = async () => {
      // Very conservative check: only process if not limited and not already busy
      if (isProcessing.current || checkRateLimit()) return;
      
      const pendingIssue = issues.find(i => i.status === 'PENDING');
      if (!pendingIssue) return;

      isProcessing.current = true;
      
      // Update local state to show resolving
      setIssues(prev => prev.map(i => i.id === pendingIssue.id ? { ...i, status: 'RESOLVING' } : i));
      
      try {
        const response = await resolvePendingIssue(pendingIssue, state);
        setIssues(prev => prev.map(i => i.id === pendingIssue.id ? { ...i, status: 'RESOLVED', autoResponse: response } : i));
      } catch (e: any) {
        // If it's a quota error, just revert status to pending so it can try again later when reset
        setIssues(prev => prev.map(i => i.id === pendingIssue.id ? { ...i, status: 'PENDING' } : i));
      } finally {
        isProcessing.current = false;
      }
    };
    
    // Throttled even more: check every 45 seconds to preserve quota for high-intent user tasks
    const timer = setInterval(processOneIssue, 45000);
    return () => clearInterval(timer);
  }, [issues, state.regime]);

  return (
    <div className="bg-zinc-950/40 border border-zinc-800 rounded p-4 flex flex-col h-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 border-b border-zinc-800 pb-2">
        <h3 className="text-zinc-500 font-black uppercase tracking-widest text-[9px]">Autonomous Response Engine</h3>
        <div className="flex gap-2 items-center">
          <span className={`w-1 h-1 rounded-full ${checkRateLimit() ? 'bg-amber-500' : 'bg-cyan-500'} animate-pulse`}></span>
          <span className="text-[7px] mono text-zinc-700 uppercase">
            {checkRateLimit() ? 'QUOTA_EXHAUSTED' : 'MONITOR_ACTIVE'}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-hide">
        {issues.map(issue => (
          <div key={issue.id} className={`p-3 border rounded-sm relative overflow-hidden transition-all duration-500 ${
            issue.status === 'RESOLVED' ? 'border-zinc-800/50 bg-zinc-900/10 opacity-70' : 
            issue.status === 'RESOLVING' ? 'border-cyan-500/30 bg-cyan-500/5' : 'border-magenta-500/30 bg-magenta-500/5'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <span className={`text-[8px] mono font-bold px-1.5 py-0.5 rounded-sm ${
                issue.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-500' : 'bg-amber-500/20 text-amber-500'
              }`}>
                {issue.severity}
              </span>
              <span className="text-[7px] mono text-zinc-600 uppercase">{issue.status}</span>
            </div>
            
            <h4 className="text-[10px] font-black text-zinc-200 uppercase mb-1">{issue.title}</h4>
            <p className="text-[9px] text-zinc-500 leading-tight mb-3 uppercase tracking-tighter">{issue.description}</p>
            
            {issue.autoResponse && (
              <div className="mt-2 pt-2 border-t border-zinc-800/50 animate-in fade-in slide-in-from-left-2 duration-700">
                <div className="text-[7px] mono text-cyan-500 mb-1 uppercase font-black tracking-widest">Auto_Response_Packet</div>
                <p className="text-[9px] text-cyan-400 italic font-medium leading-relaxed">
                  "{issue.autoResponse}"
                </p>
              </div>
            )}
            
            {issue.status === 'RESOLVING' && (
              <div className="absolute inset-x-0 bottom-0 h-0.5 bg-cyan-500/30 overflow-hidden">
                <div className="h-full bg-cyan-500 w-1/3 animate-[shimmer_1.5s_infinite]"></div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {checkRateLimit() && (
        <div className="mt-4 p-2 bg-amber-500/10 border border-amber-500/20 rounded text-[8px] mono text-amber-500 text-center uppercase tracking-widest font-bold">
          Neural link restricted. Sequential resolution on standby.
        </div>
      )}
    </div>
  );
};

export default ResponseMonitor;
