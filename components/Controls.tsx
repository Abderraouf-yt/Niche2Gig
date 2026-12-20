
import React, { useState } from 'react';
import type { ScoringWeights, NicheGoal } from '../types';

interface ControlsProps {
  weights: ScoringWeights;
  setWeights: React.Dispatch<React.SetStateAction<ScoringWeights>>;
  onAnalyze: () => void;
  isLoading: boolean;
}

const GOAL_PRESETS: Record<Exclude<NicheGoal, 'custom'>, { 
  label: string; 
  description: string; 
  icon: string;
  weights: ScoringWeights 
}> = {
  'balanced': { 
    label: 'Balanced', 
    description: 'Optimal mix of profit and speed.', 
    icon: '⚖️',
    weights: { demand: 6, competition: -4, averagePrice: 4, trend: 5, scalability: 5 } 
  },
  'quick-start': { 
    label: 'Quick Start', 
    description: 'High demand, easy entry points.', 
    icon: '⚡',
    weights: { demand: 10, competition: -2, averagePrice: 2, trend: 8, scalability: 3 } 
  },
  'high-ticket': { 
    label: 'High Ticket', 
    description: 'Low volume, maximum premium.', 
    icon: '💎',
    weights: { demand: 4, competition: -8, averagePrice: 10, trend: 4, scalability: 7 } 
  },
  // Added missing trend-hunter preset to resolve TypeScript error
  'trend-hunter': { 
    label: 'Trend Hunter', 
    description: 'Emerging tech & viral momentum.', 
    icon: '📈',
    weights: { demand: 8, competition: -3, averagePrice: 5, trend: 10, scalability: 6 } 
  },
  'ai-hybrid': { 
    label: 'AI Scale', 
    description: 'Max leverage with AI workflows.', 
    icon: '🤖',
    weights: { demand: 7, competition: -5, averagePrice: 6, trend: 7, scalability: 10 } 
  },
};

const Slider: React.FC<{ label: string; value: number; onChange: (val: number) => void }> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-tighter w-24">{label}</span>
    <input
      type="range"
      min="-10"
      max="10"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="flex-1 h-1 bg-neutral-800 rounded-full appearance-none cursor-pointer accent-brand-orange"
    />
    <span className="text-[10px] font-black tabular-nums w-6 text-right text-brand-orange">{value > 0 ? `+${value}` : value}</span>
  </div>
);

export const Controls: React.FC<ControlsProps> = ({ weights, setWeights, onAnalyze, isLoading }) => {
  const [activeGoal, setActiveGoal] = useState<NicheGoal>('balanced');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const applyPreset = (goal: Exclude<NicheGoal, 'custom'>) => {
    setActiveGoal(goal);
    setWeights(GOAL_PRESETS[goal].weights);
  };

  const updateWeight = (key: keyof ScoringWeights, val: number) => {
    setActiveGoal('custom');
    setWeights(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em]">Primary Strategy</label>
        <div className="grid grid-cols-1 gap-2">
          {(Object.keys(GOAL_PRESETS) as Array<Exclude<NicheGoal, 'custom'>>).map((goal) => (
            <button
              key={goal}
              onClick={() => applyPreset(goal)}
              className={`p-3 rounded-xl border text-left transition-all flex items-center space-x-3 ${
                activeGoal === goal 
                ? 'bg-brand-orange border-brand-orange text-white shadow-lg' 
                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <span className="text-xl">{GOAL_PRESETS[goal].icon}</span>
              <div>
                <div className="text-[11px] font-black uppercase tracking-tight">{GOAL_PRESETS[goal].label}</div>
                <div className={`text-[9px] font-medium leading-tight ${activeGoal === goal ? 'text-white/80' : 'text-neutral-500'}`}>
                  {GOAL_PRESETS[goal].description}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-2">
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between text-[10px] font-black text-neutral-600 uppercase tracking-widest hover:text-neutral-400 transition-colors"
        >
          <span>Advanced Tuning</span>
          <svg className={`w-3 h-3 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        {showAdvanced && (
          <div className="mt-4 space-y-4 p-4 bg-black/40 rounded-xl border border-white/5 animate-in slide-in-from-top-2 duration-200">
            <Slider label="Velocity" value={weights.demand} onChange={(v) => updateWeight('demand', v)} />
            <Slider label="Friction" value={weights.competition} onChange={(v) => updateWeight('competition', v)} />
            <Slider label="Premium" value={weights.averagePrice} onChange={(v) => updateWeight('averagePrice', v)} />
            <Slider label="Momentum" value={weights.trend} onChange={(v) => updateWeight('trend', v)} />
            <Slider label="Leverage" value={weights.scalability} onChange={(v) => updateWeight('scalability', v)} />
          </div>
        )}
      </div>

      <button
        onClick={onAnalyze}
        disabled={isLoading}
        className="w-full bg-brand-orange hover:bg-orange-600 disabled:bg-neutral-800 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-brand-orange/10 uppercase tracking-widest text-[11px] flex items-center justify-center space-x-3 group"
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
        ) : (
          <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
        )}
        <span>{isLoading ? 'Scanning Market...' : 'Sync Market Nodes'}</span>
      </button>
    </div>
  );
};
