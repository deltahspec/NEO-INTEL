
import React from 'react';
import { CalendarEvent } from '../types';

const MOCK_EVENTS: CalendarEvent[] = [
  { id: 'e1', time: '14:30', currency: 'USD', event: 'Core PCE Price Index m/m', impact: 'HIGH', forecast: '0.3%', previous: '0.2%' },
  { id: 'e2', time: '15:00', currency: 'USD', event: 'Chicago PMI', impact: 'MEDIUM', forecast: '45.1', previous: '44.8' },
  { id: 'e3', time: '16:00', currency: 'GBP', event: 'MPC Member Mann Speaks', impact: 'MEDIUM' },
  { id: 'e4', time: '20:00', currency: 'USD', event: 'FOMC Meeting Minutes', impact: 'HIGH' },
];

const EconomicCalendar: React.FC = () => {
  return (
    <div className="bg-zinc-900/30 border border-zinc-800/50 rounded p-6 flex flex-col h-full overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Macro Economic Calendar</h3>
        <div className="text-[8px] mono text-zinc-700">SESSION: NY ACTIVE</div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[8px] mono text-zinc-600 uppercase border-b border-zinc-800">
              <th className="pb-2 font-bold">Time</th>
              <th className="pb-2 font-bold">Cur</th>
              <th className="pb-2 font-bold">Event</th>
              <th className="pb-2 font-bold text-center">Impact</th>
              <th className="pb-2 font-bold text-right">F / P</th>
            </tr>
          </thead>
          <tbody className="text-[9px] mono uppercase">
            {MOCK_EVENTS.map(ev => (
              <tr key={ev.id} className={`border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-colors ${ev.impact === 'HIGH' ? 'bg-red-500/5' : ''}`}>
                <td className="py-3 text-zinc-400">{ev.time}</td>
                <td className="py-3 font-bold text-zinc-200">{ev.currency}</td>
                <td className="py-3 pr-2 truncate max-w-[120px] text-zinc-300 font-medium">{ev.event}</td>
                <td className="py-3 text-center">
                  <span className={`px-1.5 py-0.5 rounded-sm font-black ${
                    ev.impact === 'HIGH' ? 'bg-red-500/10 text-red-500 border border-red-500/30' :
                    ev.impact === 'MEDIUM' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' :
                    'bg-cyan-500/10 text-cyan-500 border border-cyan-500/30'
                  }`}>
                    {ev.impact[0]}
                  </span>
                </td>
                <td className="py-3 text-right text-zinc-500">
                  {ev.forecast || '--'} / {ev.previous || '--'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 pt-4 border-t border-zinc-800 flex justify-between items-center">
        <span className="text-[8px] mono text-zinc-700">Next High Impact: 02h 14m</span>
        <button className="text-[8px] mono text-cyan-500/60 hover:text-cyan-400 uppercase font-bold">Full Calendar →</button>
      </div>
    </div>
  );
};

export default EconomicCalendar;
