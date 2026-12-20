
import React, { useState } from 'react';
import type { FilterState } from '../types';

interface FilterControlsProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

const TIER_CONFIGS = [
  { id: 'all', label: 'All Tiers', desc: 'Full market scan', icon: '🌐', price: [0, 2000] },
  { id: 'entry', label: 'Entry', desc: '$0 - $150 range', icon: '🌱', price: [0, 150] },
  { id: 'pro', label: 'Pro', desc: '$150 - $500 range', icon: '🚀', price: [150, 500] },
  { id: 'high', label: 'High-Ticket', desc: '$500+ scale', icon: '💎', price: [500, 2000] },
];

export const FilterControls: React.FC<FilterControlsProps> = ({ filters, setFilters }) => {
  const [activeTier, setActiveTier] = useState('all');
  const [isCustomizing, setIsCustomizing] = useState(false);

  const applyTier = (tierId: string) => {
    const tier = TIER_CONFIGS.find(t => t.id === tierId);
    if (!tier) return;
    
    setActiveTier(tierId);
    setFilters(prev => ({
      ...prev,
      price: { min: tier.price[0], max: tier.price[1] }
    }));
  };

  return (
    <div className="bg-[#171717] rounded-2xl border border-[#262626] p-6 shadow-2xl space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-black text-white uppercase tracking-[0.2em] italic">Market Filter</h2>
        <button 
          onClick={() => {
            setFilters({ price: { min: 0, max: 2000 }, demand: { min: 1, max: 10 }, competition: { min: 1, max: 10 } });
            setActiveTier('all');
          }}
          className="text-[9px] font-black text-neutral-600 hover:text-white transition-colors uppercase tracking-widest"
        >
          Reset
        </button>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {TIER_CONFIGS.map(tier => (
            <button
              key={tier.id}
              onClick={() => applyTier(tier.id)}
              className={`p-3 rounded-xl border text-left transition-all group ${
                activeTier === tier.id 
                ? 'bg-neutral-800 border-brand-orange' 
                : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-sm">{tier.icon}</span>
                <span className={`text-[10px] font-black uppercase tracking-tight ${activeTier === tier.id ? 'text-brand-orange' : 'text-neutral-400'}`}>
                  {tier.label}
                </span>
              </div>
              <div className="text-[8px] font-medium text-neutral-600 group-hover:text-neutral-500 transition-colors">
                {tier.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-white/5 space-y-4">
        <button 
          onClick={() => setIsCustomizing(!isCustomizing)}
          className="w-full flex items-center justify-between text-[10px] font-black text-neutral-600 uppercase tracking-widest hover:text-neutral-400 transition-colors"
        >
          <span>Custom Constraints</span>
          <svg className={`w-3 h-3 transition-transform ${isCustomizing ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isCustomizing && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-1 duration-200">
             {/* Simple Range Display */}
             <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-[9px] font-bold text-neutral-500 uppercase">
                    <span>Target Price Pool</span>
                    <span className="text-brand-orange">${filters.price.min} — ${filters.price.max}</span>
                  </div>
                  <input 
                    type="range" min="0" max="2000" step="50"
                    value={filters.price.max}
                    onChange={(e) => setFilters(prev => ({ ...prev, price: { ...prev.price, max: Number(e.target.value) } }))}
                    className="w-full h-1 bg-neutral-800 rounded-full appearance-none accent-brand-orange"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-[8px] font-black text-neutral-600 uppercase tracking-widest">Min Demand</span>
                    <div className="flex items-center justify-between bg-neutral-900 p-2 rounded-lg border border-neutral-800">
                      <button onClick={() => setFilters(p => ({...p, demand: {...p.demand, min: Math.max(1, p.demand.min - 1)}}))} className="text-neutral-600 hover:text-white px-2">-</button>
                      <span className="text-xs font-black text-white">{filters.demand.min}</span>
                      <button onClick={() => setFilters(p => ({...p, demand: {...p.demand, min: Math.min(10, p.demand.min + 1)}}))} className="text-neutral-600 hover:text-white px-2">+</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[8px] font-black text-neutral-600 uppercase tracking-widest">Max Competition</span>
                    <div className="flex items-center justify-between bg-neutral-900 p-2 rounded-lg border border-neutral-800">
                      <button onClick={() => setFilters(p => ({...p, competition: {...p.competition, max: Math.max(1, p.competition.max - 1)}}))} className="text-neutral-600 hover:text-white px-2">-</button>
                      <span className="text-xs font-black text-white">{filters.competition.max}</span>
                      <button onClick={() => setFilters(p => ({...p, competition: {...p.competition, max: Math.min(10, p.competition.max + 1)}}))} className="text-neutral-600 hover:text-white px-2">+</button>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between opacity-40 pt-2">
        <div className="flex items-center space-x-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          <span className="text-[8px] font-black text-neutral-500 uppercase tracking-widest">Auto-Crawl Active</span>
        </div>
        <span className="text-[8px] font-black text-neutral-600 uppercase tracking-tighter italic">v8.2 Secure Node</span>
      </div>
    </div>
  );
};
