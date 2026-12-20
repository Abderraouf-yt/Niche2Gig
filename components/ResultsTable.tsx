
import React, { useState } from 'react';
import type { ScoredNiche, Niche } from '../types';
import { GigTaskModal } from './GigTaskModal';
import { CompetitionModal } from './CompetitionModal';
import { exportSingleNicheBlueprint } from '../utils/exportUtils';

interface ResultsTableProps {
  data: ScoredNiche[];
  expandedNiche: string | null;
  setExpandedNiche: (nicheName: string | null) => void;
  savedNiches: Niche[];
  onToggleSave: (niche: Niche) => void;
}

const NicheCard: React.FC<{ 
  niche: ScoredNiche; 
  isExpanded: boolean; 
  isSaved: boolean;
  onToggle: () => void;
  onToggleSave: () => void;
  onViewGig: () => void;
  onDeepDive: () => void;
}> = ({ niche, isExpanded, isSaved, onToggle, onToggleSave, onViewGig, onDeepDive }) => {
  
  const isHydrating = niche.status === 'hydrating' || niche.status === 'discovered';

  const getDifficultyColor = (diff: number) => {
    if (diff <= 3) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    if (diff <= 7) return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
    return 'text-red-400 bg-red-400/10 border-red-400/20';
  };

  const getDifficultyLabel = (diff: number) => {
    if (diff <= 3) return 'Low Difficulty';
    if (diff <= 7) return 'Moderate Difficulty';
    return 'High Difficulty';
  };

  const difficultyStyles = getDifficultyColor(niche.deliveryDifficulty);

  return (
    <div 
      className={`smithery-card rounded-xl p-5 flex flex-col h-full cursor-pointer transition-all duration-300 relative overflow-hidden group border-2 ${
        isExpanded ? 'border-brand-orange shadow-2xl scale-[1.02]' : 'border-[#262626] hover:border-brand-orange/40'
      } ${isHydrating ? 'opacity-80' : ''}`}
      onClick={onToggle}
    >
      {isHydrating && (
        <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800 overflow-hidden">
           <div className="h-full bg-brand-orange animate-progress-fast"></div>
        </div>
      )}

      <button 
        onClick={(e) => { e.stopPropagation(); onToggleSave(); }}
        className={`absolute top-0 left-0 p-3 z-10 transition-colors ${isSaved ? 'text-brand-orange' : 'text-neutral-700 hover:text-neutral-500'}`}
      >
        <svg className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
      </button>

      <div className="absolute top-0 right-0">
        <div className={`text-[10px] font-black px-3 py-1.5 rounded-bl-xl transition-colors flex items-center space-x-2 ${isExpanded ? 'bg-brand-orange text-white' : 'bg-[#262626] text-neutral-400'}`}>
          <span className={`w-1.5 h-1.5 rounded-full bg-current ${isHydrating ? 'animate-pulse' : ''}`}></span>
          <span>SCORE: {niche.score}</span>
        </div>
      </div>

      <div className="flex items-start justify-between mb-5 pt-5">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl transition-all duration-300 ${isExpanded ? 'bg-brand-orange text-white rotate-3 shadow-lg shadow-brand-orange/20' : 'bg-neutral-800 text-neutral-400'} ${isHydrating ? 'animate-pulse' : ''}`}>
            {niche.niche.charAt(0)}
          </div>
          <div>
            <h3 className="text-white font-black text-lg leading-tight group-hover:text-brand-orange transition-colors">
              {niche.niche}
            </h3>
            <div className="flex items-center space-x-2 mt-1">
               <span className="text-neutral-600 text-[9px] font-black uppercase tracking-widest">{niche.targetAudience.split(' ')[0]} Sector</span>
               <span className="w-1 h-1 rounded-full bg-neutral-700"></span>
               <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${difficultyStyles.split(' ').slice(0,3).join(' ')}`}>
                 {getDifficultyLabel(niche.deliveryDifficulty)}
               </span>
            </div>
          </div>
        </div>
      </div>

      <p className={`text-neutral-400 text-xs mb-6 flex-grow leading-relaxed font-medium ${isExpanded ? '' : 'line-clamp-3'}`}>
        {niche.description}
      </p>

      {isHydrating && (
        <div className="mb-4 flex items-center space-x-2">
           <span className="text-[8px] font-black text-brand-orange uppercase tracking-[0.2em] animate-pulse">Synchronizing Details...</span>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[#262626] pt-5 mt-auto">
        <div className="flex items-center space-x-5">
          <div className="flex flex-col">
            <span className="text-[9px] text-neutral-600 font-black uppercase tracking-tighter">Entry Price</span>
            <span className="text-sm font-black text-emerald-500 tabular-nums">${niche.averagePrice}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-neutral-600 font-black uppercase tracking-tighter">Market Demand</span>
            <span className="text-sm font-black text-white tabular-nums">{niche.demand}/10</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {!isHydrating && (
            <>
              <button onClick={(e) => { e.stopPropagation(); onDeepDive(); }} className="p-2.5 bg-brand-orange/10 hover:bg-brand-orange text-brand-orange hover:text-white rounded-xl transition-all border border-brand-orange/20">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </button>
              <button onClick={(e) => { e.stopPropagation(); onViewGig(); }} className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-xl transition-all border border-neutral-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              </button>
            </>
          )}
        </div>
      </div>

      {isExpanded && !isHydrating && (
        <div className="mt-5 pt-5 border-t border-[#262626] animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-4">
            <div className="bg-brand-orange/5 p-4 rounded-xl border border-brand-orange/20 relative">
              <span className="text-[9px] text-brand-orange font-black uppercase tracking-widest block mb-2">Delivery Strategy</span>
              <p className="text-xs text-neutral-200 leading-relaxed italic font-medium">"{niche.battlePlan}"</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); exportSingleNicheBlueprint(niche); }} className="w-full bg-neutral-800 hover:bg-brand-orange text-white text-[10px] font-black py-4 rounded-xl border border-neutral-700 transition-all uppercase tracking-widest shadow-lg">
              Download Full Audit
            </button>
          </div>
        </div>
      )}
      <style>{`
        @keyframes progress-fast {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
        .animate-progress-fast {
          animation: progress-fast 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export const ResultsTable: React.FC<ResultsTableProps> = ({ 
  data, expandedNiche, setExpandedNiche, savedNiches, onToggleSave 
}) => {
  const [selectedGigNiche, setSelectedGigNiche] = useState<ScoredNiche | null>(null);
  const [selectedAuditNiche, setSelectedAuditNiche] = useState<ScoredNiche | null>(null);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
        {data.map((niche) => (
          <NicheCard key={niche.niche} niche={niche} isExpanded={expandedNiche === niche.niche} isSaved={savedNiches.some(s => s.niche === niche.niche)} onToggle={() => setExpandedNiche(expandedNiche === niche.niche ? null : niche.niche)} onToggleSave={() => onToggleSave(niche)} onViewGig={() => setSelectedGigNiche(niche)} onDeepDive={() => setSelectedAuditNiche(niche)} />
        ))}
      </div>
      <GigTaskModal isOpen={!!selectedGigNiche} niche={selectedGigNiche} onClose={() => setSelectedGigNiche(null)} />
      <CompetitionModal isOpen={!!selectedAuditNiche} niche={selectedAuditNiche} onClose={() => setSelectedAuditNiche(null)} />
    </div>
  );
};
