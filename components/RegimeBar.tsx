
import React from 'react';
import { MarketState } from '../types';
import { REGIME_COLORS, RISK_COLORS, POLICY_COLORS, COLORS } from '../constants';

interface RegimeBarProps {
  state: MarketState;
}

const RegimeBar: React.FC<RegimeBarProps> = ({ state }) => {
  const stability = state.systemQuality > 80 ? 'HIGH' : 'UNSTABLE';
  
  return (
    <div className="w-full h-12 bg-[#050505] border-b border-zinc-900 flex items-center px-8 justify-between text-[11px] font-bold tracking-[0.15em] mono uppercase z-50">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-4 group cursor-help">
          <span className="text-zinc-600">VOLATILITY_CORE:</span>
          <span style={{ color: REGIME_COLORS[state.regime] }} className="pulse-cyan glow-cyan">
            {state.regime}
          </span>
          <div className="w-px h-4 bg-zinc-800"></div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-zinc-600">RISK_REGIME:</span>
          <span style={{ color: RISK_COLORS[state.risk] }} className="glow-amber">
            {state.risk}
          </span>
          <div className="w-px h-4 bg-zinc-800"></div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-zinc-600">POLICY_BIAS:</span>
          <span style={{ color: POLICY_COLORS[state.policy] }}>
            {state.policy}
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-4">
          <span className="text-zinc-600">STABILITY:</span>
          <span className={stability === 'HIGH' ? 'text-cyan-400' : 'text-amber-500'}>{stability}</span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${state.systemQuality > 80 ? 'bg-cyan-500 shadow-[0_0_10px_#06b6d4]' : 'bg-amber-500 animate-pulse'}`}></div>
          <span className="text-zinc-400">SYNC: 100%</span>
        </div>
        
        <div className="text-zinc-700 font-medium">
          {new Date(state.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })} UTC
        </div>
      </div>
    </div>
  );
};

export default RegimeBar;
