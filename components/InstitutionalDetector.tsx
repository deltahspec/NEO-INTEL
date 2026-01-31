
import React, { useState, useEffect } from 'react';
import { InstitutionalAnomaly, MarketState } from '../types';
import { COLORS } from '../constants';
import { decodeInstitutionalIntent } from '../services/geminiService';

interface InstitutionalDetectorProps {
  marketState: MarketState;
}

const MOCK_ANOMALIES: InstitutionalAnomaly[] = [
  { id: 'a1', type: 'DARK_POOL_BLOCK', symbol: 'BTC/USD', intensity: 85, intent: 'ACCUMULATION', timestamp: Date.now() },
  { id: 'a2', type: 'ALGO_TWAP_DETECTION', symbol: 'NVDA', intensity: 62, intent: 'DISTRIBUTION', timestamp: Date.now() - 300000 },
  { id: 'a3', type: 'GAMMA_TRAP', symbol: 'ES1!', intensity: 94, intent: 'LIQUIDITY_GRAB', timestamp: Date.now() - 600000 },
];

const InstitutionalDetector: React.FC<InstitutionalDetectorProps> = ({ marketState }) => {
  const [anomalies, setAnomalies] = useState<InstitutionalAnomaly[]>(MOCK_ANOMALIES);
  const [decodes, setDecodes] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleDecode = async (anomaly: InstitutionalAnomaly) => {
    if (decodes[anomaly.id] || loadingId) return;
    setLoadingId(anomaly.id);
    const result = await decodeInstitutionalIntent(anomaly, marketState);
    setDecodes(prev => ({ ...prev, [anomaly.id]: result }));
    setLoadingId(null);
  };

  return (
    <div className="w-full h-full bg-zinc-950/20 rounded border border-zinc-800/50 p-4 flex flex-col relative overflow-hidden group">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
          Dark Flow & Institutional Decoder
          <span className="animate-pulse w-1.5 h-1.5 rounded-full bg-magenta-500 shadow-[0_0_8px_#ff00ff]"></span>
        </h2>
        <div className="text-[8px] mono text-zinc-600">OFF_EXCHANGE_SCAN: ACTIVE</div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1 scrollbar-hide">
        {anomalies.map((anomaly) => (
          <div 
            key={anomaly.id}
            className="bg-zinc-900/40 border border-zinc-800/40 p-3 hover:border-magenta-500/50 transition-all cursor-pointer relative overflow-hidden"
            onClick={() => handleDecode(anomaly)}
          >
            {/* Shimmer Effect for Dark Pool */}
            {anomaly.type === 'DARK_POOL_BLOCK' && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-magenta-500/5 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] pointer-events-none"></div>
            )}

            <div className="flex justify-between items-start mb-2">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-zinc-200 mono">{anomaly.symbol}</span>
                <span className="text-[8px] mono text-magenta-400">{anomaly.type}</span>
              </div>
              <div className="text-right">
                <div className="text-[8px] mono text-zinc-500">INTENSITY</div>
                <div className="text-[10px] mono font-bold" style={{ color: anomaly.intensity > 80 ? COLORS.RED : COLORS.AMBER }}>
                  {anomaly.intensity}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-magenta-500" 
                  style={{ width: `${anomaly.intensity}%`, boxShadow: '0 0 10px #ff00ff' }}
                ></div>
              </div>
              <span className="text-[8px] mono text-zinc-400 font-bold uppercase">{anomaly.intent}</span>
            </div>

            {decodes[anomaly.id] ? (
              <div className="mt-2 pt-2 border-t border-zinc-800/50 animate-in fade-in slide-in-from-top-1 duration-500">
                <p className="text-[9px] leading-relaxed text-zinc-400 italic">
                  <span className="text-magenta-500 mr-1 font-bold">INTEL:</span>
                  {decodes[anomaly.id]}
                </p>
              </div>
            ) : (
              <div className="mt-2 text-[8px] mono text-zinc-600 text-center uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                {loadingId === anomaly.id ? 'Decoding Neural Patterns...' : 'Click to Decipher Institutional Logic'}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 text-[8px] mono text-zinc-700 flex justify-between items-center">
        <span>DETECTED_SKEW: <span className="text-magenta-500 font-bold">BEARISH_TRAP_PROB_HI</span></span>
        <span>SCAN_REF: DP_{Date.now().toString().slice(-4)}</span>
      </div>

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default InstitutionalDetector;
