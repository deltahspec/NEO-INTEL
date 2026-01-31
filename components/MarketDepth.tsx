
import React, { useEffect, useState } from 'react';
import { COLORS } from '../constants';

interface DepthLevel {
  price: number;
  size: number;
  cumulative: number;
}

const MarketDepth: React.FC<{ symbol: string; midPrice: number }> = ({ symbol, midPrice }) => {
  const [bids, setBids] = useState<DepthLevel[]>([]);
  const [asks, setAsks] = useState<DepthLevel[]>([]);

  useEffect(() => {
    // Synthetic Depth Generator
    const generateDepth = () => {
      const step = midPrice > 1000 ? 5 : 0.05;
      const newBids: DepthLevel[] = [];
      const newAsks: DepthLevel[] = [];
      let cumBid = 0;
      let cumAsk = 0;

      for (let i = 1; i <= 15; i++) {
        const bidSize = Math.random() * 50 + (i === 5 ? 120 : 0); // Whale walls
        const askSize = Math.random() * 50 + (i === 8 ? 150 : 0);
        cumBid += bidSize;
        cumAsk += askSize;
        
        newBids.push({ price: midPrice - i * step, size: bidSize, cumulative: cumBid });
        newAsks.push({ price: midPrice + i * step, size: askSize, cumulative: cumAsk });
      }
      setBids(newBids);
      setAsks(newAsks.reverse());
    };

    generateDepth();
    const interval = setInterval(generateDepth, 2000);
    return () => clearInterval(interval);
  }, [midPrice]);

  const maxCum = Math.max(
    bids[bids.length - 1]?.cumulative || 1,
    asks[0]?.cumulative || 1
  );

  return (
    <div className="bg-zinc-950/40 border border-zinc-800 rounded p-4 flex flex-col h-full font-mono text-[9px] select-none">
      <div className="flex justify-between items-center mb-4 border-b border-zinc-800 pb-2">
        <h3 className="text-zinc-500 font-black uppercase tracking-widest">Depth of Market: {symbol}</h3>
        <span className="text-cyan-400 font-black animate-pulse">L2_LIVE</span>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Asks (Sell Orders) */}
        <div className="flex-1 flex flex-col-reverse justify-end gap-[1px] mb-2">
          {asks.map((level, i) => (
            <div key={i} className="flex items-center group">
              <div className="w-16 text-magenta-500 font-bold">{level.price.toFixed(2)}</div>
              <div className="flex-1 h-3 bg-zinc-900/50 relative overflow-hidden">
                <div 
                  className="absolute right-0 top-0 bottom-0 bg-magenta-500/20 transition-all duration-700"
                  style={{ width: `${(level.cumulative / maxCum) * 100}%` }}
                ></div>
                <div className="absolute right-2 top-0 bottom-0 flex items-center text-magenta-400 opacity-60 group-hover:opacity-100 transition-opacity">
                  {level.size.toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Current Price Divider */}
        <div className="py-2 border-y border-zinc-800 flex justify-between px-2 bg-zinc-900/30">
          <span className="text-zinc-400 font-bold uppercase tracking-tighter">Spread Index</span>
          <span className="text-zinc-100 font-black text-xs">{midPrice.toFixed(2)}</span>
          <span className="text-zinc-600 font-bold">0.02%</span>
        </div>

        {/* Bids (Buy Orders) */}
        <div className="flex-1 flex flex-col gap-[1px] mt-2">
          {bids.map((level, i) => (
            <div key={i} className="flex items-center group">
              <div className="w-16 text-cyan-500 font-bold">{level.price.toFixed(2)}</div>
              <div className="flex-1 h-3 bg-zinc-900/50 relative overflow-hidden">
                <div 
                  className="absolute left-0 top-0 bottom-0 bg-cyan-500/20 transition-all duration-700"
                  style={{ width: `${(level.cumulative / maxCum) * 100}%` }}
                ></div>
                <div className="absolute left-2 top-0 bottom-0 flex items-center text-cyan-400 opacity-60 group-hover:opacity-100 transition-opacity">
                  {level.size.toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-2 border-t border-zinc-900 flex justify-between text-[7px] text-zinc-700 uppercase">
        <span>Dealer Gamma: -1.2M</span>
        <span>Skew: 0.14B</span>
      </div>
    </div>
  );
};

export default MarketDepth;
