
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { COLORS } from '../constants';
import { ForecastScenario } from '../types';

interface ForecastConeProps {
  scenarios: ForecastScenario[];
  currentValue: number;
}

const ForecastCone: React.FC<ForecastConeProps> = ({ scenarios, currentValue }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 60, bottom: 20, left: 20 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, 10]).range([0, innerWidth]);
    const y = d3.scaleLinear()
      .domain([currentValue * 0.8, currentValue * 1.2])
      .range([innerHeight, 0]);

    // Draw paths for each scenario
    scenarios.forEach((s, i) => {
      const color = s.label === 'Aggressive' ? COLORS.ELECTRIC_GREEN : s.label === 'Conservative' ? COLORS.AMBER : COLORS.CYAN;
      
      const area = d3.area<any>()
        .x((_, j) => x(j))
        .y0((_, j) => y(currentValue * (1 - (s.downside / 100) * (j / 10))))
        .y1((_, j) => y(currentValue * (1 + (s.upside / 100) * (j / 10))))
        .curve(d3.curveBasis);

      const dummyData = Array.from({ length: 11 });

      g.append('path')
        .datum(dummyData)
        .attr('d', area)
        .attr('fill', color)
        .attr('fill-opacity', 0.05 + (i * 0.05))
        .attr('stroke', color)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', s.label === 'Conservative' ? '4,4' : 'none')
        .attr('class', 'transition-all duration-1000');

      // Add label at the end of the cone
      g.append('text')
        .attr('x', innerWidth + 5)
        .attr('y', y(currentValue * (1 + (s.upside / 100))))
        .attr('fill', color)
        .attr('class', 'text-[8px] mono font-bold uppercase')
        .text(s.label);
    });

    // Baseline current price
    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', y(currentValue))
      .attr('y2', y(currentValue))
      .attr('stroke', '#27272a')
      .attr('stroke-width', 1);

  }, [scenarios, currentValue]);

  return (
    <div className="w-full h-full min-h-[160px] relative overflow-hidden group">
      <div className="absolute top-2 left-2 z-10 text-[8px] mono text-zinc-600 uppercase">Probability Cone (Confidence 92%)</div>
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
};

export default ForecastCone;
