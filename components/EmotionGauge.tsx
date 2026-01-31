
import React from 'react';
import { COLORS } from '../constants';

interface EmotionGaugeProps {
  score: number; // 0-100
  stress: number; // 0-100
  label: string;
}

const EmotionGauge: React.FC<EmotionGaugeProps> = ({ score, stress, label }) => {
  const radius = 60;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Needle rotation calculation (Score mapping to -90 to 90 degrees)
  const needleRotation = (score / 100) * 180 - 90;

  return (
    <div className="bg-zinc-950/40 border border-zinc-800 rounded p-4 flex flex-col items-center justify-center relative overflow-hidden group h-full">
      <div className="absolute top-2 left-4 text-[9px] mono text-zinc-600 font-black uppercase tracking-widest">
        Systemic Emotion Gauge
      </div>

      <div className="relative mt-4">
        <svg height={radius * 2} width={radius * 2} className="rotate-[-90deg]">
          <circle
            stroke="#27272a"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={score > 50 ? COLORS.CYAN : COLORS.MAGENTA}
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-1000"
          />
        </svg>

        {/* Needle */}
        <div 
          className="absolute top-1/2 left-1/2 w-1 h-14 bg-white/80 origin-bottom rounded-full transition-all duration-1000"
          style={{ transform: `translate(-50%, -100%) rotate(${needleRotation}deg)` }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rounded-full"></div>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="text-xl font-black text-zinc-100 mono">{score}</span>
          <span className="text-[7px] mono text-zinc-500 font-bold uppercase -mt-1">INDEX</span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <div className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${score > 50 ? 'text-cyan-400' : 'text-magenta-400'}`}>
          {label}
        </div>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1 bg-zinc-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-red-500 animate-pulse shadow-[0_0_8px_#ff3131]" 
              style={{ width: `${stress}%` }}
            ></div>
          </div>
          <span className="text-[8px] mono text-zinc-600 uppercase">Stress: {stress}%</span>
        </div>
      </div>

      <div className="absolute bottom-2 right-4 text-[7px] mono text-zinc-800">
        VERIFYING_FEAR_GREED_NODES
      </div>
    </div>
  );
};

export default EmotionGauge;
