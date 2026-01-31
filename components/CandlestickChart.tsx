
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { COLORS } from '../constants';
import { TimeFrame, Candle } from '../types';

interface CandlestickChartProps {
  symbol: string;
  currentPrice: number;
  count?: number;
  timeframe?: TimeFrame;
  showVolume?: boolean;
  upColor?: string;
  downColor?: string;
  gridOpacity?: number;
}

const CandlestickChart: React.FC<CandlestickChartProps> = ({ 
  currentPrice, 
  count = 40, 
  timeframe = '1H',
  showVolume = true,
  upColor = COLORS.CYAN,
  downColor = COLORS.MAGENTA,
  gridOpacity = 0.05
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !tooltipRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    d3.select(containerRef.current).select('svg').remove();
    
    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('class', 'overflow-visible');

    const tooltip = d3.select(tooltipRef.current);

    // Standard institutional margins (Right axis room)
    const margin = { 
      top: 20, 
      right: width > 500 ? 60 : 40, 
      bottom: width > 500 ? 30 : 20, 
      left: 10 
    };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Define split heights for Volume (Standard 20/80 split)
    const volumeHeight = showVolume ? innerHeight * 0.2 : 0;
    const priceHeight = innerHeight - (showVolume ? volumeHeight + 10 : 0);

    // Data Configuration
    const config = {
      '1M': { vol: 0.0005, trend: 0.00005, vMult: 100 },
      '5M': { vol: 0.001, trend: 0.0001, vMult: 250 },
      '1H': { vol: 0.004, trend: 0.0005, vMult: 1000 },
      '1D': { vol: 0.01, trend: 0.002, vMult: 5000 }
    }[timeframe];

    // Synthetic Data Generator (Institutional Heuristics)
    const candles: Candle[] = [];
    let lastClose = currentPrice;
    for (let i = 0; i < count; i++) {
      const volatility = lastClose * config.vol;
      const trendBias = (Math.random() - 0.5) * lastClose * config.trend;
      const open = lastClose + (Math.random() - 0.5) * volatility + trendBias;
      const close = lastClose;
      const high = Math.max(open, close) + Math.random() * (volatility / 2);
      const low = Math.min(open, close) - Math.random() * (volatility / 2);
      const volume = Math.random() * config.vMult + (Math.abs(close - open) / volatility) * (config.vMult / 2);
      
      candles.unshift({ open, high, low, close, volume, time: i });
      lastClose = open;
    }

    const x = d3.scaleBand()
      .domain(candles.map(d => d.time.toString()))
      .range([0, innerWidth])
      .padding(0.3);

    const yPrice = d3.scaleLinear()
      .domain([
        d3.min(candles, d => d.low)! * 0.999,
        d3.max(candles, d => d.high)! * 1.001
      ])
      .range([priceHeight, 0]);

    const yVolume = d3.scaleLinear()
      .domain([0, d3.max(candles, d => d.volume)! * 1.2])
      .range([innerHeight, innerHeight - volumeHeight]);

    const chartGroup = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Helper: Price Formatting
    const formatPrice = (p: number) => p.toLocaleString(undefined, { 
      minimumFractionDigits: currentPrice > 100 ? 2 : 4, 
      maximumFractionDigits: currentPrice > 100 ? 2 : 5 
    });

    // Grid Lines
    chartGroup.append('g')
      .attr('class', 'grid')
      .attr('stroke', '#52525b')
      .attr('stroke-opacity', gridOpacity)
      .call(d3.axisRight(yPrice)
        .ticks(5)
        .tickSize(innerWidth)
        .tickFormat(() => "")
      );

    // Right-side Price Axis
    chartGroup.append('g')
      .attr('transform', `translate(${innerWidth}, 0)`)
      .call(d3.axisRight(yPrice).ticks(5).tickFormat(d => formatPrice(d as number)))
      .attr('class', 'text-[9px] mono text-zinc-600')
      .select('.domain').remove();

    // Bottom Time Axis
    chartGroup.append('g')
      .attr('transform', `translate(0, ${innerHeight})`)
      .call(d3.axisBottom(x).tickValues(x.domain().filter((d,i) => i % (count/5) === 0)).tickFormat(d => `T-${d}`))
      .attr('class', 'text-[8px] mono text-zinc-700')
      .select('.domain').remove();

    // Main Candlestick Pane
    const candlesGroup = chartGroup.append('g').attr('class', 'candles');

    // Wicks
    candlesGroup.selectAll('.wick')
      .data(candles)
      .enter()
      .append('line')
      .attr('x1', d => x(d.time.toString())! + x.bandwidth() / 2)
      .attr('x2', d => x(d.time.toString())! + x.bandwidth() / 2)
      .attr('y1', d => yPrice(d.high))
      .attr('y2', d => yPrice(d.low))
      .attr('stroke', d => d.close >= d.open ? upColor : downColor)
      .attr('stroke-width', 1)
      .attr('opacity', 0.5);

    // Bodies
    candlesGroup.selectAll('.candle-body')
      .data(candles)
      .enter()
      .append('rect')
      .attr('x', d => x(d.time.toString())!)
      .attr('y', d => yPrice(Math.max(d.open, d.close)))
      .attr('width', x.bandwidth())
      .attr('height', d => Math.max(1, Math.abs(yPrice(d.open) - yPrice(d.close))))
      .attr('fill', d => d.close >= d.open ? upColor : downColor)
      .attr('fill-opacity', 0.8)
      .attr('filter', d => `drop-shadow(0 0 4px ${d.close >= d.open ? upColor : downColor}33)`);

    // Volume Pane
    if (showVolume) {
      const volGroup = chartGroup.append('g').attr('class', 'volume');
      volGroup.selectAll('.vol-bar')
        .data(candles)
        .enter()
        .append('rect')
        .attr('x', d => x(d.time.toString())!)
        .attr('y', d => yVolume(d.volume))
        .attr('width', x.bandwidth())
        .attr('height', d => Math.max(0, innerHeight - yVolume(d.volume)))
        .attr('fill', d => d.close >= d.open ? upColor : downColor)
        .attr('opacity', 0.2);
    }

    // Interaction Layer
    const interactionGroup = chartGroup.append('g').attr('class', 'interaction');

    interactionGroup.selectAll('.hitbox')
      .data(candles)
      .enter()
      .append('rect')
      .attr('x', d => x(d.time.toString())!)
      .attr('y', 0)
      .attr('width', x.bandwidth())
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('mouseenter', (event, d) => {
        tooltip.style('opacity', 1);
        const candleColorClass = d.close >= d.open ? 'text-cyan-400' : 'text-magenta-400';
        tooltip.html(`
          <div class="flex flex-col gap-1 p-1">
            <div class="flex justify-between gap-6 border-b border-zinc-800 pb-1 mb-1">
              <span class="text-zinc-500 font-bold">STATE:</span>
              <span class="${candleColorClass} font-black">${d.close >= d.open ? 'BULLISH' : 'BEARISH'}</span>
            </div>
            <div class="grid grid-cols-2 gap-x-4 gap-y-0.5">
              <span class="text-zinc-500">OPEN:</span> <span class="text-zinc-100 text-right">${formatPrice(d.open)}</span>
              <span class="text-zinc-500">HIGH:</span> <span class="text-green-400 text-right">${formatPrice(d.high)}</span>
              <span class="text-zinc-500">LOW:</span> <span class="text-red-400 text-right">${formatPrice(d.low)}</span>
              <span class="text-zinc-500">CLOSE:</span> <span class="text-zinc-100 text-right">${formatPrice(d.close)}</span>
              ${showVolume ? `<span class="text-zinc-500">VOL:</span> <span class="text-amber-500 text-right">${Math.round(d.volume).toLocaleString()}</span>` : ''}
            </div>
          </div>
        `);
      })
      .on('mousemove', (event) => {
        const [mX, mY] = d3.pointer(event);
        const tooltipWidth = tooltipRef.current?.offsetWidth || 120;
        const tooltipHeight = tooltipRef.current?.offsetHeight || 80;
        
        // Dynamic positioning with offset
        let posX = mX + margin.left + 20;
        let posY = mY + margin.top - tooltipHeight / 2;

        if (posX + tooltipWidth > width) posX = mX + margin.left - tooltipWidth - 20;
        if (posY < 10) posY = 10;
        if (posY + tooltipHeight > height - 10) posY = height - tooltipHeight - 10;

        tooltip
          .style('left', `${posX}px`)
          .style('top', `${posY}px`);
      })
      .on('mouseleave', () => {
        tooltip.style('opacity', 0);
      });

  }, [currentPrice, count, timeframe, showVolume, upColor, downColor, gridOpacity]);

  return (
    <div ref={containerRef} className="w-full h-full relative select-none">
      <div 
        ref={tooltipRef}
        className="absolute z-50 pointer-events-none opacity-0 transition-opacity duration-150 bg-zinc-950/95 border border-zinc-800 p-2 mono text-[9px] uppercase font-black shadow-2xl backdrop-blur-sm"
        style={{ minWidth: '130px' }}
      ></div>
    </div>
  );
};

export default CandlestickChart;
