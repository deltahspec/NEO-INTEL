
import React, { useEffect, useState } from 'react';
import { NewsItem } from '../types';
import { getLiveMarketNews, checkRateLimit } from '../services/geminiService';

const LiveNewsFeed: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNews = async () => {
    // Don't poll if hidden or rate limited
    if (loading || document.visibilityState === 'hidden' || checkRateLimit()) return;
    
    setLoading(true);
    const latest = await getLiveMarketNews();
    if (latest.length > 0) {
      setNews(latest);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNews();
    
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchNews();
    };

    document.addEventListener('visibilitychange', handleVisibility);

    // News updates are slower in institutional flows. 10 minutes is sufficient for NFR.
    const interval = setInterval(fetchNews, 600000); 
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded flex flex-col h-full overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] scanline"></div>
      
      <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></div>
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Institutional News Wire</h3>
        </div>
        <div className="flex items-center gap-2">
           {loading && <span className="text-[8px] mono text-cyan-500 animate-pulse">TERMINAL_SYNC...</span>}
           <span className="text-[8px] mono text-zinc-700 uppercase">Status: {checkRateLimit() ? 'OFFLINE_HEURISTIC' : 'LIVE_FEED'}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-6">
        {news.length === 0 ? (
          <div className="h-full flex items-center justify-center">
             <span className="text-[9px] mono text-zinc-700 uppercase tracking-widest animate-pulse">Establishing secure link...</span>
          </div>
        ) : (
          news.map((item) => (
            <div key={item.id} className="group cursor-default border-l border-zinc-800 hover:border-cyan-500/50 pl-4 transition-all">
              <div className="flex justify-between items-start mb-1.5">
                <span className="text-[8px] mono text-zinc-600">{item.time}</span>
                <span className={`text-[8px] mono font-bold ${
                  item.sentiment === 'BULLISH' ? 'text-green-500' : 
                  item.sentiment === 'BEARISH' ? 'text-red-500' : 'text-zinc-500'
                }`}>
                  [{item.sentiment}]
                </span>
              </div>
              <p className="text-[10px] font-bold leading-relaxed text-zinc-300 group-hover:text-zinc-100 transition-colors uppercase tracking-tight">
                {item.headline}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="px-6 py-3 border-t border-zinc-800/50 bg-zinc-900/10">
         <div className="flex justify-between items-center">
            <span className="text-[8px] mono text-zinc-600 uppercase">Bandwidth Efficiency: {checkRateLimit() ? 'ECONOMY' : 'OPTIMIZED'}</span>
            <button 
              onClick={fetchNews} 
              disabled={loading || checkRateLimit()}
              className="text-[8px] mono text-zinc-500 hover:text-cyan-400 transition-colors uppercase disabled:opacity-30"
            >
              Manual_Update
            </button>
         </div>
      </div>
    </div>
  );
};

export default LiveNewsFeed;
