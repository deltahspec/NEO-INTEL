
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { COLORS } from '../constants';

const PlayerRadar: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const radius = Math.min(width, height) / 2 - 40;

    d3.select(containerRef.current).select('svg').remove();
    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const participants = [
      { name: 'Central Banks', influence: 0.9, aggression: 0.2, type: 'policy' },
      { name: 'Dealers', influence: 0.7, aggression: 0.8, type: 'flow' },
      { name: 'Real Money', influence: 0.6, aggression: 0.4, type: 'investment' },
      { name: 'Leveraged Funds', influence: 0.8, aggression: 0.9, type: 'speculation' },
      { name: 'Retail', influence: 0.2, aggression: 0.5, type: 'noise' }
    ];

    // Radial grids
    [0.2, 0.4, 0.6, 0.8, 1].forEach(r => {
      svg.append('circle')
        .attr('r', r * radius)
        .attr('fill', 'none')
        .attr('stroke', '#27272a')
        .attr('stroke-width', 1);
    });

    const angleScale = d3.scalePoint()
      .domain(participants.map(d => d.name))
      .range([0, 2 * Math.PI]);

    // Draw lines & labels
    participants.forEach(p => {
      const angle = angleScale(p.name)!;
      const x = Math.cos(angle - Math.PI / 2) * radius;
      const y = Math.sin(angle - Math.PI / 2) * radius;

      svg.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', x)
        .attr('y2', y)
        .attr('stroke', '#27272a')
        .attr('stroke-dasharray', '2,2');

      // Player node
      const dist = p.influence * radius;
      const nx = Math.cos(angle - Math.PI / 2) * dist;
      const ny = Math.sin(angle - Math.PI / 2) * dist;

      const nodeG = svg.append('g').attr('transform', `translate(${nx},${ny})`);
      
      nodeG.append('circle')
        .attr('r', p.aggression * 15 + 4)
        .attr('fill', p.aggression > 0.7 ? COLORS.MAGENTA : COLORS.CYAN)
        .attr('opacity', 0.6)
        .attr('class', p.aggression > 0.8 ? 'pulse-cyan' : '');

      nodeG.append('text')
        .attr('dy', 25)
        .attr('text-anchor', 'middle')
        .attr('fill', '#9ca3af')
        .attr('class', 'text-[8px] mono uppercase font-bold')
        .text(p.name);
    });

    // Radar title
    svg.append('text')
      .attr('y', -radius - 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#52525b')
      .attr('class', 'text-[10px] mono uppercase font-bold')
      .text('Flow & Player Radar');

  }, []);

  return <div ref={containerRef} className="w-full h-full bg-zinc-900/10 border border-zinc-800/40 rounded flex items-center justify-center overflow-hidden" />;
};

export default PlayerRadar;
