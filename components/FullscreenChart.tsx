
import React, { useState, useEffect } from 'react';
import { AssetData, TimeFrame, MarketState, IntelligenceInsight } from '../types';
import { COLORS } from '../constants';
import CandlestickChart from './CandlestickChart';
import { getAssetAnalysis, checkRateLimit } from '../services/geminiService';

interface FullscreenChartProps {
  asset: AssetData;
  marketState: MarketState;
  onClose: () => void;
}

const FullscreenChart: React.FC<FullscreenChartProps> = ({ asset, marketState, onClose }) => {
  const [timeframe, setTimeframe] = useState<TimeFrame>('1H');
  const [analysis, setAnalysis] = useState<IntelligenceInsight | null>(null);
  const [loading, setLoading] = useState(false);
  
  const getPriceColor = () => asset.change >= 0 ? COLORS.ELECTRIC_GREEN : COLORS.RED;

  useEffect(() => {
    const fetchAnalysis = async () => {
      setLoading(true);
      try {
        const result = await getAssetAnalysis(asset, marketState);
        setAnalysis(result);
      } catch (e) {
        console.error("Neural analysis failed", e);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [asset.id, marketState.regime]);

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950/90 backdrop-blur-xl flex flex-col p-8 scanline animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex justify-between items-start mb-12">
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-black mono tracking-tighter text-zinc-100">{asset.symbol}</h1>
            <span className="text-[10px] mono border border-zinc-700 px-2 py-0.5 text-zinc-500 rounded uppercase">Institutional Feed</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-5xl font-bold mono" style={{ color: getPriceColor() }}>
              {asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
            </div>
            <div className="flex flex-col">
              <span className="text-xs mono text-zinc-500 uppercase font-bold">Session Delta</span>
              <span className="text-xl mono font-bold" style={{ color: getPriceColor() }}>
                {asset.change > 0 ? '+' : ''}{asset.change.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-sm">
            {(['1M', '5M', '1H', '1D'] as TimeFrame[]).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-4 py-1 text-[10px] mono font-bold transition-all border ${
                  timeframe === tf 
                    ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10 shadow-[0_0_10px_rgba(6,182,212,0.15)]' 
                    : 'border-transparent text-zinc-600 hover:text-zinc-400'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button 
            onClick={onClose}
            className="p-3 bg-zinc-900 border border-zinc-800 hover:border-cyan-500 text-zinc-400 hover:text-cyan-400 transition-all rounded-sm group"
          >
            <span className="text-xs mono font-bold mr-2 opacity-0 group-hover:opacity-100 transition-opacity">EXIT_FOCUS</span>
            <svg className="w-6 h-6 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-8 min-h-0">
        {/* Large Chart Area */}
        <div className="flex-[3] bg-zinc-900/40 border border-zinc-800/60 rounded-sm p-8 relative flex flex-col overflow-hidden">
          <div className="absolute top-4 right-8 flex gap-6 text-[10px] mono text-zinc-600 uppercase">
             <div className="flex items-center gap-2">
               <span className="text-zinc-500">PERIOD:</span> 
               <span className="text-cyan-400 font-bold">{timeframe}</span>
             </div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Momentum</div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-magenta-500"></span> Mean Reversion</div>
          </div>
          
          <div className="flex-1">
            <CandlestickChart symbol={asset.symbol} currentPrice={asset.price} count={80} timeframe={timeframe} />
          </div>

          <div className="mt-8 grid grid-cols-4 gap-4 border-t border-zinc-800 pt-6">
            <div className="space-y-1">
              <span className="text-[9px] mono text-zinc-500 uppercase">Implied Volatility</span>
              <div className="text-lg mono text-zinc-200">{asset.volatility.toFixed(1)}%</div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] mono text-zinc-500 uppercase">Liquidity Depth</span>
              <div className="text-lg mono text-zinc-200">{asset.liquidityScore}/100</div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] mono text-zinc-500 uppercase">Pressure Vector</span>
              <div className="text-lg mono text-cyan-400 uppercase font-bold">{asset.pressure}</div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] mono text-zinc-500 uppercase">Dominant Influence</span>
              <div className="text-lg mono text-zinc-200">{asset.dominantPlayer}</div>
            </div>
          </div>
        </div>

        {/* Sidebar Intelligence */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="bg-zinc-900/40 border border-zinc-800/60 p-6 space-y-4">
             <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">Vulnerability Assessment</h3>
             <div className="space-y-4">
               <div className="flex justify-between items-center text-[11px] mono">
                 <span className="text-zinc-500">Absorption Potential</span>
                 <span className="text-green-400">HIGH</span>
               </div>
               <div className="flex justify-between items-center text-[11px] mono">
                 <span className="text-zinc-500">Cascade Risk</span>
                 <span className="text-amber-500">MODERATE</span>
               </div>
               <div className="flex justify-between items-center text-[11px] mono">
                 <span className="text-zinc-500">Dealer Gamma Exposure</span>
                 <span className="text-magenta-500">NEGATIVE</span>
               </div>
             </div>
          </div>

          <div className="flex-1 bg-zinc-900/40 border border-zinc-800/60 p-6 flex flex-col relative overflow-hidden">
             <div className="flex justify-between items-center border-b border-zinc-800 pb-2 mb-4">
               <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Neural Intelligence Feed</h3>
               {loading && <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></div>}
             </div>
             
             <div className="flex-1 space-y-4 overflow-y-auto pr-2 scrollbar-hide">
               {loading ? (
                 <div className="flex flex-col gap-4 animate-pulse mt-4">
                   <div className="h-2 bg-zinc-800 rounded w-full"></div>
                   <div className="h-2 bg-zinc-800 rounded w-3/4"></div>
                   <div className="h-2 bg-zinc-800 rounded w-5/6"></div>
                   <span className="text-[9px] mono text-zinc-700 uppercase tracking-tighter mt-2 italic">Scanning institutional order flow patterns...</span>
                 </div>
               ) : (
                 <div className="space-y-4">
                   <div className="border-l-2 border-cyan-500 pl-4 py-1">
                     <div className="text-[9px] mono text-zinc-600 mb-2 uppercase font-black">AI_STRUCTURAL_MAPPING</div>
                     <p className="text-zinc-300 leading-relaxed text-[11px] mono">
                       {analysis?.text || "No intelligence packets received. Re-scanning environment..."}
                     </p>
                   </div>
                   
                   {analysis?.sources && analysis.sources.length > 0 && (
                     <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-zinc-800/50">
                        {analysis.sources.map((src, i) => (
                          <a 
                            key={i} 
                            href={src.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[8px] mono text-cyan-600 hover:text-cyan-400 transition-colors border border-cyan-900/30 px-2 py-0.5 rounded-sm flex items-center gap-1 uppercase"
                          >
                            Macro_Ref_{i+1}
                          </a>
                        ))}
                     </div>
                   )}

                   <div className="border-l border-magenta-500/50 pl-4 py-1 opacity-60 hover:opacity-100 transition-opacity">
                     <div className="text-[9px] mono text-magenta-500 mb-1 uppercase">TACTICAL_BIAS</div>
                     <p className="text-zinc-500 text-[10px] mono italic leading-tight">
                       Correlation matrix suggests delta exposure is currently skewed toward liquidity voids above current resistance.
                     </p>
                   </div>
                 </div>
               )}
             </div>
             
             <div className="mt-auto pt-6 flex gap-3">
               <button className="flex-1 h-12 bg-cyan-600/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-400 font-bold mono text-xs uppercase transition-all shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                 EXECUTE_LONG
               </button>
               <button className="flex-1 h-12 bg-magenta-600/10 border border-magenta-500/30 hover:bg-magenta-500/20 text-magenta-400 font-bold mono text-xs uppercase transition-all shadow-[0_0_20px_rgba(236,72,153,0.1)]">
                 EXECUTE_SHORT
               </button>
             </div>
          </div>
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="mt-12 h-16 border-t border-zinc-800 flex items-center justify-between text-[10px] mono text-zinc-500 uppercase tracking-widest">
        <div className="flex gap-12">
           <div className="flex flex-col">
             <span className="text-[8px] mb-1">Correlation Index (Asset/Risk)</span>
             <span className="text-zinc-300">0.84</span>
           </div>
           <div className="flex flex-col">
             <span className="text-[8px] mb-1">System Confidence Level</span>
             <span className="text-cyan-400">{checkRateLimit() ? '65% (HEURISTIC)' : '92% (NEURAL)'}</span>
           </div>
        </div>
        <div>
          TIMESTAMP_REF: {new Date().toISOString()}
        </div>
      </div>
    </div>
  );
};

export default FullscreenChart;
