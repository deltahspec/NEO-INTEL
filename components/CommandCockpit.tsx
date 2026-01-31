
import React, { useState, useRef, useEffect } from 'react';
import { MarketState } from '../types';
import { transcribeAudio, performDeepReasoning } from '../services/geminiService';
import { COLORS } from '../constants';

interface CommandCockpitProps {
  state: MarketState;
}

const RESEARCH_TEMPLATE = `Objective (one sentence):
Assess the current state and forward trajectory of [asset / currency / market] to support [trading / investment / risk-management] decisions over [time horizon].

1. Context Definition (facts only)
Asset(s):
Timeframe(s): intraday / short-term / medium-term / structural
Market regime assumption (if any): risk-on, risk-off, late-cycle, transition, crisis
Relevant benchmarks (rates, indices, peers):

2. Key Drivers to Evaluate (explicit mechanisms)
Analyze only drivers that can change expectations, not noise:
Monetary policy: current stance, expected path, credibility
Real yields & rate differentials: direction, momentum, constraints
Liquidity conditions: funding stress, reserve usage, balance sheet trends
Fiscal / political risk: policy uncertainty, sustainability, signaling
Cross-asset confirmation: equities, bonds, commodities, volatility
Positioning & flows: institutional bias, hedging pressure, asymmetry

3. What Has Changed Recently
New information introduced in the last [24h / 48h / week]
Whether this information alters prior assumptions or merely confirms them
Distinguish signal vs delayed reaction

4. Market Interpretation Test
For each major development:
Is the market pricing it correctly, underpricing it, or mispricing it?
Evidence: yields, futures, options skew, correlations

5. Forward Scenarios (probabilistic, not narrative)
Provide 3 scenarios only:
Base case (≈50–60%)
Bullish / Upside case (≈20–30%)
Bearish / Downside case (≈10–20%)

6. Invalidations & Red Flags
What data or price action would prove this analysis wrong
Which commonly cited indicators are misleading in this context

7. Decision-Relevant Output
Bias: bullish / bearish / neutral / asymmetric
Conviction level: low / medium / high
Time sensitivity: immediate / conditional / slow-burn

8. Explicit Limitations
Unknowns
Data lag risks
Political or exogenous wildcard factors`;

const CommandCockpit: React.FC<CommandCockpitProps> = ({ state }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [inputMode, setInputMode] = useState<'VOICE' | 'MANUAL'>('MANUAL');
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [reasoning, setReasoning] = useState('');
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.onstop = handleStop;
      mediaRecorder.current.start();
      setIsRecording(true);
      setTranscript('Listening for institutional command...');
    } catch (err) {
      console.error("Mic access denied", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  const handleStop = async () => {
    const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = (reader.result as string).split(',')[1];
      setTranscript('Transcribing neural frequency...');
      try {
        const text = await transcribeAudio(base64Audio);
        setTranscript(text);
        setManualInput(text);
      } catch (e) {
        setTranscript('Transcription error. Signal lost.');
      }
    };
  };

  const triggerDeepReasoning = async () => {
    const query = inputMode === 'MANUAL' ? manualInput : transcript;
    if (!query) return;
    
    setIsThinking(true);
    setReasoning('');
    try {
      const result = await performDeepReasoning(query, state);
      setReasoning(result);
    } catch (e) {
      setReasoning('Deep reasoning failed to converge.');
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded p-6 flex flex-col gap-4 relative overflow-hidden h-full">
      <div className="absolute inset-0 noise-bg opacity-[0.05] pointer-events-none"></div>
      
      <div className="flex justify-between items-center z-10">
        <div className="flex items-center gap-6">
          <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
            Command_Cockpit
            {isRecording && <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>}
            {isThinking && <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></span>}
          </h3>
          <div className="flex bg-zinc-900/50 p-1 border border-zinc-800 rounded-sm">
            <button 
              onClick={() => setInputMode('VOICE')} 
              className={`px-3 py-1 text-[8px] mono font-bold uppercase transition-all ${inputMode === 'VOICE' ? 'bg-zinc-800 text-cyan-400 shadow-inner' : 'text-zinc-600'}`}
            >
              Voice
            </button>
            <button 
              onClick={() => setInputMode('MANUAL')} 
              className={`px-3 py-1 text-[8px] mono font-bold uppercase transition-all ${inputMode === 'MANUAL' ? 'bg-zinc-800 text-cyan-400 shadow-inner' : 'text-zinc-600'}`}
            >
              Terminal
            </button>
          </div>
        </div>
        <div className="text-[8px] mono text-zinc-700">KERNEL: G3_PRO_NEURAL_v2.5</div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden z-10">
        {/* Input Area */}
        <div className="flex-1 flex flex-col gap-4 min-h-[300px]">
          {inputMode === 'VOICE' ? (
            <div className={`flex-1 p-4 bg-zinc-900/50 border rounded-sm transition-all duration-300 flex items-center justify-center ${isRecording ? 'border-red-500/50' : 'border-zinc-800'}`}>
              <p className={`text-[12px] mono font-bold text-center ${isRecording ? 'text-red-400 animate-pulse' : 'text-zinc-500'}`}>
                {transcript || 'PRESS_HOLD_TO_TRANSCRIBE_MACRO_COMMANDS'}
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-[8px] mono text-zinc-600 uppercase font-black">Manual_Research_Input</span>
                <button 
                  onClick={() => setManualInput(RESEARCH_TEMPLATE)}
                  className="text-[8px] mono text-cyan-500/60 hover:text-cyan-400 transition-colors uppercase font-bold border border-cyan-900/30 px-2 py-0.5 rounded-sm"
                >
                  LOAD_RESEARCH_TEMPLATE
                </button>
              </div>
              <textarea 
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="ENTER_STRUCTURED_RESEARCH_PARAMETERS..."
                className="flex-1 bg-zinc-900/30 border border-zinc-800 focus:border-cyan-500/30 focus:outline-none p-4 text-[11px] mono text-zinc-200 resize-none scrollbar-hide placeholder-zinc-800 leading-relaxed rounded-sm"
              />
            </div>
          )}

          <div className="flex gap-4 pt-2 border-t border-zinc-900/50">
            {inputMode === 'VOICE' ? (
              <button 
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onMouseLeave={stopRecording}
                className={`flex-1 py-3 rounded-sm font-black mono text-[10px] uppercase tracking-widest transition-all ${
                  isRecording ? 'bg-red-600/20 border-red-500 text-red-500 shadow-[0_0_15px_#ef4444]' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                } border`}
              >
                {isRecording ? 'RELEASE_TO_COMMIT' : 'HOLD_TO_VOICE_COMMAND'}
              </button>
            ) : (
              <button 
                onClick={() => setManualInput('')}
                className="px-6 py-3 bg-zinc-900 border border-zinc-800 text-zinc-600 font-black mono text-[10px] uppercase tracking-widest hover:text-zinc-400 rounded-sm"
              >
                Clear
              </button>
            )}
            <button 
              onClick={triggerDeepReasoning}
              disabled={isThinking || (inputMode === 'MANUAL' ? !manualInput : !transcript)}
              className="flex-1 py-3 bg-cyan-600/10 border border-cyan-500/40 text-cyan-400 font-black mono text-[10px] uppercase tracking-widest hover:bg-cyan-500/20 disabled:opacity-20 transition-all rounded-sm shadow-[0_0_20px_rgba(6,182,212,0.1)]"
            >
              Execute_Deep_Reason
            </button>
          </div>
        </div>

        {/* Output Area */}
        <div className={`flex-[1.5] p-5 bg-zinc-900/20 border border-zinc-800 rounded-sm flex flex-col overflow-hidden relative ${isThinking ? 'scanline' : ''}`}>
          <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent pointer-events-none"></div>
          <div className="text-[8px] mono text-zinc-600 mb-3 uppercase flex justify-between items-center z-10">
            <span>Neural_Reasoning_Packet_Output</span>
            {isThinking && <span className="animate-pulse text-cyan-500 font-black">BUDGET_ALLOCATION: 32768T</span>}
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-hide z-10">
            {isThinking ? (
              <div className="space-y-4 animate-pulse pt-2">
                <div className="h-2 bg-zinc-800 rounded w-full"></div>
                <div className="h-2 bg-zinc-800 rounded w-5/6"></div>
                <div className="h-2 bg-zinc-800 rounded w-4/6"></div>
                <div className="h-2 bg-zinc-800 rounded w-full"></div>
                <div className="h-2 bg-zinc-800 rounded w-3/4"></div>
                <div className="mt-8 text-[9px] mono text-zinc-700 uppercase italic">Parsing institutional skew & liquidity clusters...</div>
              </div>
            ) : (
              <div className="text-[11px] leading-relaxed text-zinc-400 font-medium whitespace-pre-wrap mono">
                {reasoning ? (
                  <div className="space-y-4">
                    <div className="border-l border-cyan-500/50 pl-4">
                      {reasoning}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-800 opacity-50">
                    <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0012 18.75c-1.03 0-1.9-.693-2.166-1.638l-.548-.547z" />
                    </svg>
                    <span className="text-[10px] tracking-[0.3em] font-black uppercase">Neural link established. Awaiting input.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandCockpit;
