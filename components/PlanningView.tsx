
import React from 'react';
import { Goal, ForecastScenario } from '../types';
import ForecastCone from './ForecastCone';

const MOCK_GOALS: Goal[] = [
  { id: 'g1', name: 'Retirement Core Alpha', target: 500000, current: 142850, deadline: '2028-12-31' },
  { id: 'g2', name: 'Risk Reserves (6M)', target: 25000, current: 18400, deadline: '2024-12-01' },
];

const SCENARIOS: ForecastScenario[] = [
  { label: 'Conservative', upside: 4, downside: 2, confidence: 95 },
  { label: 'Expected', upside: 12, downside: 8, confidence: 88 },
  { label: 'Aggressive', upside: 25, downside: 15, confidence: 62 },
];

const PlanningView: React.FC = () => {
  return (
    <div className="p-8 h-full flex flex-col gap-8 overflow-y-auto scrollbar-hide">
      <div>
        <h2 className="text-2xl font-black mono text-zinc-100 uppercase tracking-tighter">Strategic Planning</h2>
        <p className="text-[10px] mono text-zinc-500 mt-1 uppercase">Objective tracking & Probabilistic scenarios</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Goal Tracking */}
        <div className="space-y-6">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">Active Objectives</h3>
          {MOCK_GOALS.map(goal => (
            <div key={goal.id} className="bg-zinc-900/40 border border-zinc-800 p-6 rounded relative group">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h4 className="text-xs font-bold mono text-zinc-200 uppercase">{goal.name}</h4>
                  <span className="text-[8px] mono text-zinc-600 uppercase">Target Date: {goal.deadline}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black mono text-cyan-400">{Math.round((goal.current / goal.target) * 100)}%</span>
                </div>
              </div>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)] transition-all duration-1000" 
                  style={{ width: `${(goal.current / goal.target) * 100}%` }}
                ></div>
              </div>
              <div className="mt-4 flex justify-between text-[9px] mono uppercase">
                <span className="text-zinc-500">Current: ${goal.current.toLocaleString()}</span>
                <span className="text-zinc-300">Target: ${goal.target.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Forecast Modelling */}
        <div className="bg-zinc-900/20 border border-zinc-800 rounded p-6 flex flex-col">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2 mb-4">Portfolio Forecast [12-Month Projection]</h3>
          <div className="flex-1 min-h-[300px]">
            <ForecastCone scenarios={SCENARIOS} currentValue={142850} />
          </div>
          <div className="mt-6 pt-6 border-t border-zinc-800 space-y-4">
             <p className="text-[10px] leading-relaxed text-zinc-400 italic">
               "Never present forecasts as certainty. Projections are based on current implied volatility (14.2%) and historical regime shifts."
             </p>
             <div className="flex gap-2">
               <button className="flex-1 py-2 border border-zinc-800 text-[8px] mono font-bold uppercase hover:bg-zinc-800 transition-all">Conservative Model</button>
               <button className="flex-1 py-2 border border-cyan-500/40 text-cyan-400 text-[8px] mono font-bold uppercase bg-cyan-500/5 hover:bg-cyan-500/10 transition-all">Expected Path</button>
               <button className="flex-1 py-2 border border-zinc-800 text-[8px] mono font-bold uppercase hover:bg-zinc-800 transition-all">Aggressive Shift</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanningView;
