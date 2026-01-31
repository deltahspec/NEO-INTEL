
import React, { useState } from 'react';
import { AssetData, TimeFrame } from '../types';
import { COLORS } from '../constants';
import CandlestickChart from './CandlestickChart';

interface AssetTileProps {
  asset: AssetData;
  onFocus?: () => void;
}

const AssetTile: React.FC<AssetTileProps> = ({ asset, onFocus }) => {
  const [isExecuting, setIsExecuting] = useState<'BUY' | 'SELL' | null>(null);
  const [timeframe, setTimeframe] = useState<TimeFrame>('1H');

  const getPressureColor = () => {
    switch (asset.pressure) {
      case 'Absorption': return COLORS.CYAN;
      case 'Increasing': return COLORS.ELECTRIC_GREEN;
      case 'Exhaustion': return COLORS.MAGENTA;
      default: return COLORS.AMBER;
    }
  };

  const getPriceColor = () => asset.change >= 0 ? COLORS.ELECTRIC_GREEN : COLORS.RED;

  const handleAction = (type: 'BUY' | 'SELL', e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExecuting(type);
    setTimeout(() => setIsExecuting(null), 1000);
  };

  return (
    <div 
      className="bg-[#0a0a0c] border border-zinc-900 p-6 relative group hover:border-zinc-700 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer"
      style={{ flex: `1 1 320px`, maxWidth: '400px' }}
      onClick={onFocus}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-zinc-800/20 to-transparent opacity-50"></div>
      
      {/* Execution Overlay */}
      {isExecuting && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050505]/90 backdrop-blur-md transition-all duration-300">
          <div className="w-12 h-12 border-4 border-t-cyan-500 border-zinc-800 rounded-full animate-spin mb-4"></div>
          <div className={`text-[11px] mono font-black tracking-[0.3em] animate-pulse ${isExecuting === 'BUY' ? 'text-cyan-400' : 'text-magenta-400'}`}>
            COMMITTING_{isExecuting}_ORDER
          </div>
        </div>
      )}

      <div className="flex justify-between items-start mb-6 pr-4">
        <div>
          <h3 className="text-zinc-500 text-[10px] mono font-black tracking-[0.2em] uppercase mb-1">{asset.symbol}</h3>
          <div className="text-3xl font-black mono tracking-tighter glow-cyan" style={{ color: getPriceColor() }}>
            {asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] mono text-zinc-600 font-bold uppercase mb-1">24H_DELTA</div>
          <div className="text-sm font-black mono" style={{ color: getPriceColor() }}>
            {asset.change > 0 ? '+' : ''}{asset.change.toFixed(2)}%
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Liquidity Density Mini Map */}
        <div>
          <div className="flex justify-between text-[9px] mono text-zinc-600 font-black uppercase mb-1.5">
            <span>Liquidity Density</span>
            <span>{asset.liquidityScore}%</span>
          </div>
          <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden flex">
            <div className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" style={{ width: `${asset.liquidityScore}%` }}></div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-[9px] mono text-zinc-600 font-black uppercase">Core Influence</div>
            <div className="text-[11px] font-black text-zinc-300">{asset.dominantPlayer}</div>
          </div>
          <div className="text-right">
            <div className="text-[9px] mono text-zinc-600 font-black uppercase">Pressure State</div>
            <div className="text-[11px] font-black uppercase tracking-wider" style={{ color: getPressureColor() }}>
              {asset.pressure}
            </div>
          </div>
        </div>

        {/* Candlestick Chart Area */}
        <div className="relative h-24 w-full bg-[#050505] rounded border border-zinc-900 overflow-hidden">
          <CandlestickChart symbol={asset.symbol} currentPrice={asset.price} count={40} timeframe={timeframe} />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-6 border-t border-zinc-900 flex gap-4">
        <button 
          onClick={(e) => handleAction('BUY', e)}
          className="flex-1 h-10 bg-[#050505] border border-cyan-500/20 hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-200 text-[10px] mono font-black text-cyan-400 flex items-center justify-center gap-3 group/btn uppercase tracking-[0.2em]"
        >
          <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full group-hover/btn:animate-ping"></span>
          BUY
        </button>
        <button 
          onClick={(e) => handleAction('SELL', e)}
          className="flex-1 h-10 bg-[#050505] border border-magenta-500/20 hover:border-magenta-400 hover:bg-magenta-500/10 transition-all duration-200 text-[10px] mono font-black text-magenta-400 flex items-center justify-center gap-3 group/btn uppercase tracking-[0.2em]"
        >
          <span className="w-1.5 h-1.5 bg-magenta-500 rounded-full group-hover/btn:animate-ping"></span>
          SELL
        </button>
      </div>
    </div>
  );
};

export default AssetTile;
