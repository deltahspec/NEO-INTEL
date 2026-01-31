
import React, { useState, useEffect } from 'react';
import { MarketState, AssetData } from '../types';
import AssetTile from './AssetTile';
import LiquidityMap from './LiquidityMap';
import InstitutionalDetector from './InstitutionalDetector';
import PlayerRadar from './PlayerRadar';
import MarketDepth from './MarketDepth';
import EmotionGauge from './EmotionGauge';

interface MarketsViewProps {
  marketState: MarketState;
  onFocusAsset: (id: string) => void;
}

const MarketsView: React.FC<MarketsViewProps> = ({ marketState, onFocusAsset }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'MAP' | 'DEPTH'>('MAP');
  const [filterType, setFilterType] = useState<string>('ALL');

  const currencyIndices = marketState.assets.filter(a => ['DXY', 'BXY', 'EXY', 'JXY'].includes(a.symbol));
  
  const filteredAssets = marketState.assets.filter(asset => {
    const matchesSearch = asset.symbol.toLowerCase().includes(searchTerm.toLowerCase());
    const isCurrencyIndex = ['DXY', 'BXY', 'EXY', 'JXY'].includes(asset.symbol);
    
    if (filterType === 'INDICES') return matchesSearch && isCurrencyIndex;
    if (filterType === 'FOREX') return matchesSearch && asset.symbol.includes('/') && !isCurrencyIndex;
    if (filterType === 'CRYPTO') return matchesSearch && asset.symbol.includes('BTC');
    if (filterType === 'STOCKS') return matchesSearch && (asset.symbol === 'NVDA' || asset.symbol === 'ES1!');
    
    return matchesSearch;
  });

  const primaryAsset = marketState.assets[0];

  return (
    <div className="h-full flex flex-col p-6 gap-6 overflow-hidden">
      {/* Top Visualization Layer */}
      <div className="h-[45%] flex gap-6 shrink-0">
        <div className="flex-[2] min-w-0 flex flex-col gap-2">
           <div className="flex justify-between items-center px-1 mb-1">
              <div className="flex bg-zinc-900/50 p-1 border border-zinc-800 rounded-sm">
                <button onClick={() => setActiveTab('MAP')} className={`px-4 py-1 text-[9px] mono font-bold uppercase transition-all ${activeTab === 'MAP' ? 'bg-zinc-800 text-cyan-400' : 'text-zinc-600'}`}>Heat Map</button>
                <button onClick={() => setActiveTab('DEPTH')} className={`px-4 py-1 text-[9px] mono font-bold uppercase transition-all ${activeTab === 'DEPTH' ? 'bg-zinc-800 text-cyan-400' : 'text-zinc-600'}`}>Order Ladder</button>
              </div>
              {/* Highlight Bar for DXY */}
              <div className="flex items-center gap-4">
                {currencyIndices.map(idx => (
                  <div key={idx.id} className="flex flex-col items-end">
                    <span className="text-[8px] mono text-zinc-600 uppercase font-black">{idx.symbol}_VAL</span>
                    <span className={`text-[10px] mono font-black ${idx.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {idx.price.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
           </div>
           <div className="flex-1">
             {activeTab === 'MAP' ? <LiquidityMap /> : <MarketDepth symbol={primaryAsset.symbol} midPrice={primaryAsset.price} />}
           </div>
        </div>
        
        <div className="flex-1 min-w-0 flex flex-col gap-6">
          <div className="h-1/2">
            <EmotionGauge 
              score={68} 
              stress={14} 
              label="Expansion Phase" 
            />
          </div>
          <div className="h-1/2">
            <InstitutionalDetector marketState={marketState} />
          </div>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-6">
          <h2 className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.3em]">Grid Execution Terminal</h2>
          <div className="flex gap-4">
             {['ALL', 'STOCKS', 'FOREX', 'CRYPTO', 'INDICES'].map(cat => (
               <button 
                key={cat} 
                onClick={() => setFilterType(cat)}
                className={`text-[9px] mono hover:text-cyan-400 font-bold uppercase tracking-widest transition-colors ${filterType === cat ? 'text-cyan-400' : 'text-zinc-700'}`}
               >
                 {cat}
               </button>
             ))}
          </div>
        </div>
        <div className="relative group w-72">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <svg className="w-4 h-4 text-zinc-700 group-focus-within:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input 
            type="text" 
            placeholder="FILTER_TERMINAL_INPUT..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#050505] border border-zinc-900 focus:border-cyan-500/30 focus:outline-none pl-10 pr-4 py-2 text-[10px] mono tracking-[0.2em] text-zinc-300 placeholder-zinc-800 transition-all rounded-sm uppercase"
          />
        </div>
      </div>

      {/* Asset Grid */}
      <div className="flex-1 flex flex-wrap gap-6 overflow-y-auto content-start scrollbar-hide pr-2">
        {filteredAssets.map(asset => (
          <AssetTile key={asset.id} asset={asset} onFocus={() => onFocusAsset(asset.id)} />
        ))}
      </div>

      {/* Bottom Status Relay */}
      <div className="h-12 w-full border border-zinc-900 rounded-sm flex items-center px-8 bg-[#050505] text-[10px] mono tracking-[0.2em] uppercase text-zinc-600 overflow-hidden shrink-0">
        <div className="flex items-center gap-4 mr-12">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span>Execution Engine: <span className="text-zinc-300 font-black">LATENCY_OPTIMIZED</span></span>
        </div>
        <div className="flex-1 flex gap-12 items-center">
           <div className="flex gap-2"><span className="text-zinc-800">SKEW:</span> <span className="text-cyan-500 font-black">0.82 BULLISH_PRESSURE</span></div>
           <div className="flex gap-2"><span className="text-zinc-800">GAMMA:</span> <span className="text-magenta-500 font-black">-142.5M EXPOSURE</span></div>
        </div>
        <div className="text-zinc-700">FEED_ID: 0X_NI_TERMINAL_2025</div>
      </div>
    </div>
  );
};

export default MarketsView;
