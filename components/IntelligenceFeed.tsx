
import React, { useEffect, useState, useRef } from 'react';
import { MarketState, IntelligenceInsight } from '../types';
import { streamMarketIntelligence, getDeepMacroAnalysis, checkRateLimit, getCooldownRemaining } from '../services/geminiService';

interface IntelligenceFeedProps {
  state: MarketState;
}

const IntelligenceFeed: React.FC<IntelligenceFeedProps> = ({ state }) => {
  const [insights, setInsights] = useState<IntelligenceInsight[]>([
    { id: '1', text: "Terminal initializing neural causality mapping...", sources: [] }
  ]);
  const [loading, setLoading] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [deepScanning, setDeepScanning] = useState(false);
  const isStreamingRef = useRef(false);

  const startStreaming = async () => {
    if (isStreamingRef.current || document.visibilityState === 'hidden') return;
    
    setLoading(true);
    isStreamingRef.current = true;
    setIsRateLimited(checkRateLimit());
    
    const streamId = `stream-${Date.now()}`;
    
    try {
      let sourcesAccumulated: any[] = [];
      for await (const update of streamMarketIntelligence(state)) {
        sourcesAccumulated = update.sources.length > 0 ? update.sources : sourcesAccumulated;
        
        const lines = update.text.split('\n')
          .map(l => l.replace(/^[*-]\s*/, '').trim())
          .filter(l => l.length > 5);

        const newInsights = lines.map((line, idx) => ({
          id: `${streamId}-${idx}`,
          text: line,
          sources: sourcesAccumulated.slice(0, 2),
          isHeuristic: (update as any).isHeuristic,
          isCached: (update as any).isCached
        }));

        setInsights(prev => {
          const others = prev.filter(p => !p.id.startsWith(`stream-`));
          return [...newInsights, ...others].slice(0, 15);
        });
      }
    } catch (e: any) {
      if (e.message === "TERMINAL_QUOTA_EXCEEDED") {
        setIsRateLimited(true);
      }
    } finally {
      setLoading(false);
      isStreamingRef.current = false;
    }
  };

  const triggerDeepScan = async () => {
    if (deepScanning || checkRateLimit()) return;
    setDeepScanning(true);
    try {
      const proInsight = await getDeepMacroAnalysis(state);
      setInsights(prev => [proInsight, ...prev].slice(0, 15));
    } catch (e: any) {
      if (e.message === "TERMINAL_QUOTA_EXCEEDED") {
        setIsRateLimited(true);
      }
    } finally {
      setDeepScanning(false);
    }
  };

  useEffect(() => {
    startStreaming();
    
    const handleVisibility = () => { if (document.visibilityState === 'visible') startStreaming(); };
    document.addEventListener('visibilitychange', handleVisibility);

    const cooldownInterval = setInterval(() => {
      const remaining = getCooldownRemaining();
      setCooldown(remaining);
      const currentlyLimited = checkRateLimit();
      setIsRateLimited(currentlyLimited);
    }, 1000);

    return () => {
      clearInterval(cooldownInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [state.regime]);

  return (
    <div className="flex flex-col h-full bg-[#050505] border-l border-zinc-900 p-6 w-96 scanline relative overflow-hidden">
      <div className="flex items-center justify-between mb-6 z-10">
        <div className="flex flex-col">
          <h2 className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.2em]">Causal Intelligence</h2>
          {isRateLimited && (
            <span className="text-[9px] font-bold text-amber-500 mono animate-pulse uppercase mt-1">
              QUOTA_RECOVERY: {cooldown}s
            </span>
          )}
        </div>
        <div className="flex gap-3 items-center">
          {loading && (
            <div className="flex gap-1.5">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-5 pr-2 scrollbar-hide z-10">
        {insights.map((insight) => (
          <div 
            key={insight.id} 
            className={`group border-l-2 pl-4 py-3 transition-all duration-300 relative ${
              insight.isPro 
                ? 'border-magenta-500 bg-magenta-500/5' 
                : (insight as any).isHeuristic
                ? 'border-amber-600 bg-amber-600/5'
                : 'border-zinc-800 hover:border-cyan-500 bg-zinc-900/10'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className={`text-[9px] mono uppercase font-black tracking-widest ${
                (insight as any).isHeuristic ? "text-amber-500" : insight.isPro ? "text-magenta-400" : "text-zinc-600"
              }`}>
                {(insight as any).isHeuristic ? "OFFLINE_HEURISTIC" : insight.isPro ? "DEEP_CORRELATION" : "REALTIME_VECTOR"}
              </span>
              {insight.isPro && (
                <div className="text-[8px] bg-magenta-500/20 text-magenta-400 px-2 py-0.5 border border-magenta-500/30 font-black">PRO</div>
              )}
            </div>
            
            <p className={`text-[12px] leading-relaxed font-semibold tracking-tight transition-all ${insight.isPro ? 'text-zinc-100' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
              {insight.text}
            </p>

            {insight.sources.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {insight.sources.map((src, i) => (
                  <a 
                    key={i} 
                    href={src.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[9px] mono text-cyan-600 hover:text-cyan-400 transition-colors flex items-center gap-1 border border-cyan-900/30 px-2 py-0.5 rounded-sm"
                  >
                    REF_{String(i+1).padStart(2, '0')}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-6 border-t border-zinc-900 space-y-4 z-10">
        <button 
          onClick={triggerDeepScan}
          disabled={deepScanning || isRateLimited}
          className={`w-full py-3 border text-[10px] mono font-black uppercase tracking-[0.25em] transition-all shadow-lg ${
            isRateLimited
              ? 'border-zinc-900 text-zinc-800 cursor-not-allowed opacity-50'
              : deepScanning 
              ? 'border-amber-500 text-amber-500 animate-pulse' 
              : 'border-magenta-500/40 text-magenta-500 hover:bg-magenta-500 hover:text-white glow-magenta'
          }`}
        >
          {isRateLimited ? `RESTRICTED [RECOV: ${cooldown}s]` : deepScanning ? "PROCESSING_DEEP_SCAN" : "EXECUTE_DEEP_MACRO_SCAN"}
        </button>
        
        <div className="flex justify-between text-[10px] mono text-zinc-700 font-black uppercase tracking-widest">
           <span>Inference: {isRateLimited ? 'LOCAL_ONLY' : 'NEURAL_ACTIVE'}</span>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceFeed;
