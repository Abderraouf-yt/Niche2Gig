
import React, { useState, useEffect } from 'react';
import { performDeepStrategicAudit } from '../services/geminiService';
import type { ScoredNiche, StrategicAuditResult, GroundingSource } from '../types';

interface CompetitionModalProps {
  niche: ScoredNiche | null;
  onClose: () => void;
  isOpen: boolean;
}

export const CompetitionModal: React.FC<CompetitionModalProps> = ({ niche, onClose, isOpen }) => {
  const [analysis, setAnalysis] = useState<StrategicAuditResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [enrichmentPhase, setEnrichmentPhase] = useState<string>('');

  const performDeepAudit = async () => {
      if (!niche) return;
      setIsLoading(true);
      setEnrichmentPhase('Activating Grounding Nodes...');
      
      const phases = [
        'Querying Locational Hubs...',
        'Auditing Incumbent Weaknesses...',
        'Synthesizing Citations...',
        'Finalizing Field Report...'
      ];
      let pIdx = 0;
      const interval = setInterval(() => {
        setEnrichmentPhase(phases[pIdx % phases.length]);
        pIdx++;
      }, 1500);

      try {
        const result = await performDeepStrategicAudit(niche.niche, niche.targetAudience);
        setAnalysis(result);
      } catch (err) {
          console.error("Audit failed:", err);
      } finally {
          setIsLoading(false);
          clearInterval(interval);
      }
  };

  useEffect(() => {
    if (isOpen && niche && !analysis) {
        performDeepAudit();
    }
  }, [isOpen, niche]);

  if (!isOpen || !niche) return null;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex justify-center items-center z-[60] p-4" onClick={onClose}>
      <div className="bg-neutral-900 rounded-3xl shadow-2xl border border-white/5 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
        
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/40">
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse"></div>
                <h2 className="text-lg font-black text-white uppercase tracking-tighter italic">Strategic Field Intel</h2>
            </div>
            <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-[0.2em] mt-1">{niche.niche} // Grounded Operations</span>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors text-3xl leading-none">&times;</button>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar flex-1 bg-[#0d0d0d]">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-24 space-y-6 text-center">
                    <div className="relative">
                        <div className="w-24 h-24 border-2 border-brand-orange/5 border-solid rounded-full"></div>
                        <div className="absolute inset-0 w-24 h-24 border-t-2 border-brand-orange border-solid rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <svg className="w-8 h-8 text-brand-orange animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <p className="text-brand-orange font-black uppercase tracking-[0.4em] text-[11px] animate-pulse">{enrichmentPhase}</p>
                        <p className="text-[9px] text-neutral-600 mt-2 uppercase font-black tracking-widest">Grounding Citations via Google Maps & Search</p>
                    </div>
                </div>
            ) : analysis && (
                <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 space-y-10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* High-Impact Tactical Summary */}
                        <div className="lg:col-span-1 bg-brand-orange/5 border border-brand-orange/20 rounded-2xl p-6 flex flex-col justify-between">
                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-[10px] font-black text-brand-orange uppercase tracking-widest mb-2">Incumbent Weakness</h4>
                                    <p className="text-xs text-neutral-400 font-medium leading-relaxed italic">
                                        "{niche.competitorWeakness}"
                                    </p>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-brand-orange uppercase tracking-widest mb-2">Disruption Tactic</h4>
                                    <p className="text-sm text-neutral-200 font-bold leading-relaxed">
                                        "{niche.battlePlan}"
                                    </p>
                                </div>
                            </div>
                            <div className="mt-8 pt-6 border-t border-brand-orange/20">
                                <span className="text-[9px] text-neutral-500 font-black uppercase tracking-widest block mb-2">Strategic Fit Score</span>
                                <div className="h-2 w-full bg-neutral-900 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-orange" style={{ width: `${niche.score}%` }}></div>
                                </div>
                            </div>
                        </div>

                        {/* Analysis Body */}
                        <div className="lg:col-span-2 space-y-8">
                            <div className="prose prose-invert prose-sm max-w-none text-neutral-300 font-medium leading-relaxed">
                                {analysis.text.split('\n').map((line, i) => {
                                    if (line.startsWith('#')) return <h3 key={i} className="text-white font-black uppercase tracking-tight text-lg mt-8 mb-4 border-l-2 border-brand-orange pl-4">{line.replace(/#/g, '').trim()}</h3>;
                                    if (line.startsWith('-') || line.startsWith('*')) return <div key={i} className="flex space-x-3 mb-2 bg-neutral-800/20 p-3 rounded-lg border border-white/5"><span className="text-brand-orange font-black">▶</span><span>{line.substring(1).trim()}</span></div>;
                                    if (line.trim() === '') return <br key={i} />;
                                    return <p key={i} className="mb-4 text-neutral-400">{line}</p>;
                                })}
                            </div>
                        </div>
                    </div>

                    {analysis.sources.length > 0 && (
                        <div className="pt-10 border-t border-white/5">
                            <div className="flex items-center justify-between mb-6">
                                <h4 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em] flex items-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" /></svg>
                                    Grounding Evidence
                                </h4>
                                <span className="text-[9px] text-neutral-700 font-black uppercase tracking-widest">{analysis.sources.length} Verified Citations</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {analysis.sources.map((source, idx) => (
                                    <a 
                                        key={idx} 
                                        href={source.uri} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="bg-neutral-800/40 border border-white/5 p-4 rounded-xl hover:bg-neutral-800 hover:border-brand-orange/40 transition-all group"
                                    >
                                        <div className="flex items-center space-x-2 mb-1">
                                            <svg className="w-3 h-3 text-brand-orange" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" /></svg>
                                            <span className="text-[11px] font-black text-neutral-200 group-hover:text-brand-orange transition-colors truncate">{source.title}</span>
                                        </div>
                                        <span className="text-[9px] text-neutral-600 truncate block mt-1 font-mono tracking-tighter">{source.uri}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>

        <div className="p-6 bg-black/60 border-t border-white/5 flex flex-col sm:flex-row gap-4">
            <button 
                onClick={performDeepAudit} 
                disabled={isLoading} 
                className="flex-1 bg-brand-orange hover:bg-orange-600 disabled:bg-neutral-800 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-[0.2em] text-[10px] shadow-lg shadow-brand-orange/20 flex items-center justify-center space-x-3"
            >
                {isLoading && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                <span>{isLoading ? 'Recalibrating Intelligence...' : 'Refresh Field Audit'}</span>
            </button>
            <button onClick={onClose} className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 font-black py-4 rounded-2xl transition-all uppercase tracking-[0.2em] text-[10px] border border-white/5">Acknowledge Intel</button>
        </div>
      </div>
    </div>
  );
};
