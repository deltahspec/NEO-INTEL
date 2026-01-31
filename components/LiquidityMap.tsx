
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { COLORS } from '../constants';

type Session = 'TOKYO' | 'LONDON' | 'NY';

interface HeatCluster {
  price: number;
  time: number;
  intensity: number;
  type: 'BID' | 'ASK';
}

const LiquidityMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<Session>('NY');
  const [showVoids, setShowVoids] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    d3.select(containerRef.current).select('svg').remove();
    
    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const margin = { top: 40, right: 20, bottom: 40, left: 20 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Synthetic Heat Map Data
    const generateHeatData = () => {
      const data: HeatCluster[] = [];
      const steps = 40;
      const timeSteps = 20;
      
      for (let t = 0; t < timeSteps; t++) {
        for (let p = 0; p < steps; p++) {
          const price = 100 + p * 2;
          // Create "Hot" zones
          const bidHot = (Math.sin(p / 3 + t / 5) > 0.7 ? 1 : 0) * Math.random();
          const askHot = (Math.cos(p / 4 - t / 4) > 0.8 ? 1 : 0) * Math.random();
          
          if (bidHot > 0.2) data.push({ price, time: t, intensity: bidHot, type: 'BID' });
          if (askHot > 0.2) data.push({ price, time: t, intensity: askHot, type: 'ASK' });
        }
      }
      return data;
    };

    const data = generateHeatData();

    const xScale = d3.scaleLinear().domain([0, 20]).range([0, innerWidth]);
    const yScale = d3.scaleLinear().domain([100, 180]).range([innerHeight, 0]);

    // Draw Heat Particles
    g.selectAll('.heat-point')
      .data(data)
      .enter()
      .append('rect')
      .attr('x', d => xScale(d.time))
      .attr('y', d => yScale(d.price))
      .attr('width', innerWidth / 22)
      .attr('height', innerHeight / 42)
      .attr('fill', d => d.type === 'BID' ? COLORS.CYAN : COLORS.MAGENTA)
      .attr('fill-opacity', d => d.intensity * 0.4)
      .attr('filter', 'blur(4px)');

    // Draw Price Trace
    const line = d3.line<any>()
      .x((d, i) => xScale(i))
      .y(d => yScale(d))
      .curve(d3.curveBasis);

    const traceData = Array.from({ length: 21 }).map((_, i) => 140 + Math.sin(i / 3) * 10 + (Math.random() - 0.5) * 5);

    g.append('path')
      .datum(traceData)
      .attr('fill', 'none')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.8)
      .attr('d', line)
      .attr('class', 'pulse-cyan');

    // High Impact Liquidity Walls
    g.selectAll('.wall')
      .data([112, 168])
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .attr('stroke', COLORS.ELECTRIC_GREEN)
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,2')
      .attr('opacity', 0.3);

    // Voids Overlay
    if (showVoids) {
      g.append('rect')
        .attr('x', xScale(5))
        .attr('y', yScale(130))
        .attr('width', xScale(4))
        .attr('height', yScale(130) - yScale(150))
        .attr('fill', 'rgba(255, 49, 49, 0.1)')
        .attr('stroke', COLORS.RED)
        .attr('stroke-width', 0.5)
        .attr('stroke-dasharray', '2,2');

      g.append('text')
        .attr('x', xScale(5) + 5)
        .attr('y', yScale(140))
        .attr('fill', COLORS.RED)
        .attr('class', 'text-[7px] mono font-bold uppercase')
        .text('Liquidity Void Detected');
    }

    // Axes Labels
    g.append('g')
      .attr('transform', `translate(0, ${innerHeight})`)
      .call(d3.axisBottom(xScale).ticks(5).tickFormat(d => `${d}m ago`))
      .attr('class', 'text-[8px] mono text-zinc-700')
      .select('.domain').remove();

  }, [session, showVoids]);

  return (
    <div className="w-full h-full bg-[#0a0a0c] rounded border border-zinc-900 p-6 relative overflow-hidden group">
      <div className="absolute top-4 left-6 z-10">
        <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-1">Institutional Heat Map</h2>
        <div className="flex gap-4 text-[8px] mono uppercase text-zinc-600 font-bold">
           <div className="flex items-center gap-1.5"><span className="w-2 h-0.5 bg-cyan-500"></span> Bid Concentration</div>
           <div className="flex items-center gap-1.5"><span className="w-2 h-0.5 bg-magenta-500"></span> Ask Concentration</div>
        </div>
      </div>

      <div className="absolute top-4 right-6 flex gap-2 z-10">
         <button 
           onClick={() => setShowVoids(!showVoids)}
           className={`px-3 py-1 text-[8px] mono font-bold border transition-all ${showVoids ? 'border-red-500 text-red-500 bg-red-500/5' : 'border-zinc-800 text-zinc-600 hover:text-zinc-400'}`}
         >
           VOID_DETECTOR: {showVoids ? 'ON' : 'OFF'}
         </button>
         <div className="bg-zinc-900 p-1 flex rounded border border-zinc-800">
           {(['TOKYO', 'LONDON', 'NY'] as Session[]).map(s => (
             <button
               key={s}
               onClick={() => setSession(s)}
               className={`px-3 py-1 text-[8px] mono font-bold rounded-sm transition-all ${session === s ? 'bg-zinc-800 text-cyan-400' : 'text-zinc-600 hover:text-zinc-400'}`}
             >
               {s}
             </button>
           ))}
         </div>
      </div>

      <div ref={containerRef} className="w-full h-full" />
      
      <div className="absolute bottom-4 left-6 text-[8px] mono text-zinc-700 font-bold uppercase tracking-widest pointer-events-none">
        Heat_Density_Profile: NY_AM_SESSION // SYNC_STATUS: NOMINAL
      </div>
    </div>
  );
};

export default LiquidityMap;
