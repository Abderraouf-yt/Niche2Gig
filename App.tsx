
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Controls } from './components/Controls';
import { FilterControls } from './components/FilterControls';
import { ResultsTable } from './components/ResultsTable';
import { Loader } from './components/Loader';
import { OnboardingModal } from './components/OnboardingModal';
import { ExportButtons } from './components/ExportButtons';
import { SearchSection } from './components/SearchSection';
import { RisingNichesBanner } from './components/RisingNichesBanner';

import { useNicheDiscovery } from './hooks/useNicheDiscovery';
import { useNicheScoring } from './hooks/useNicheScoring';

import type { Niche, ScoringWeights, FilterState } from './types';

const App: React.FC = () => {
  const { niches, isLoading, error, progress, loadingMessage, startAnalysis } = useNicheDiscovery();
  
  const [view, setView] = useState<'market' | 'saved'>('market');
  const [expandedNiche, setExpandedNiche] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(() => localStorage.getItem('stratNodeSearchQuery') || '');
  const [showOnboarding, setShowOnboarding] = useState(() => localStorage.getItem('stratNodeOnboardingSeen') !== 'true');

  const [savedNiches, setSavedNiches] = useState<Niche[]>(() => {
    try {
      const saved = localStorage.getItem('stratNodeSavedNiches');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [filters, setFilters] = useState<FilterState>({
    price: { min: 0, max: 2000 },
    demand: { min: 1, max: 10 },
    competition: { min: 1, max: 10 },
  });
  
  const [weights, setWeights] = useState<ScoringWeights>(() => {
    try {
      const savedWeights = localStorage.getItem('fiverrNicheWeights_v5');
      if (savedWeights) return JSON.parse(savedWeights);
    } catch (e) {}
    return { demand: 6, competition: -4, averagePrice: 4, trend: 5, scalability: 8 };
  });

  const sourceData = view === 'saved' ? savedNiches : niches;
  const scoredNiches = useNicheScoring(sourceData, weights, filters, searchQuery);

  useEffect(() => localStorage.setItem('fiverrNicheWeights_v5', JSON.stringify(weights)), [weights]);
  useEffect(() => localStorage.setItem('stratNodeSearchQuery', searchQuery), [searchQuery]);
  useEffect(() => localStorage.setItem('stratNodeSavedNiches', JSON.stringify(savedNiches)), [savedNiches]);

  const toggleSaveNiche = (niche: Niche) => {
    setSavedNiches(prev => {
      const isSaved = prev.some(s => s.niche === niche.niche);
      return isSaved ? prev.filter(s => s.niche !== niche.niche) : [...prev, niche];
    });
  };

  const handleStartAnalysis = async () => {
    // Check if we need to select a key first
    if (error && error.includes("Strategic Key Invalid")) {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // After selecting, we try again
            startAnalysis(searchQuery, filters, weights);
            return;
        }
    }
    startAnalysis(searchQuery, filters, weights);
  };

  const handleKeySelection = async () => {
    if (window.aistudio) {
        await window.aistudio.openSelectKey();
        handleStartAnalysis();
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-200">
      <OnboardingModal isOpen={showOnboarding} onComplete={() => { setShowOnboarding(false); localStorage.setItem('stratNodeOnboardingSeen', 'true'); }} />
      <Header />
      
      <main className="container mx-auto px-6 pt-12 pb-24">
        <div className="max-w-4xl mx-auto text-center mb-16 relative z-50">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight italic">
            STRAT<span className="text-brand-orange">NODE</span> V8.2
          </h2>
          <p className="text-lg text-neutral-400 mb-10 max-w-2xl mx-auto font-medium">
            2026 Parallel Intelligence Audit Engine. Discover under-saturated nodes with high-velocity profit signals.
          </p>

          <div className="flex items-center justify-center space-x-4 mb-10">
            <button onClick={() => setView('market')} className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all ${view === 'market' ? 'bg-brand-orange text-white' : 'bg-neutral-900 text-neutral-500 hover:text-neutral-300'}`}>
              Market Explorer
            </button>
            <button onClick={() => setView('saved')} className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all flex items-center space-x-2 ${view === 'saved' ? 'bg-brand-orange text-white' : 'bg-neutral-900 text-neutral-500 hover:text-neutral-300'}`}>
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" /></svg>
              <span>Saved Nodes ({savedNiches.length})</span>
            </button>
          </div>
          
          <SearchSection query={searchQuery} setQuery={setSearchQuery} activeNiches={niches.map(n => n.niche)} />
        </div>

        {!isLoading && scoredNiches.length > 0 && (
          <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-1000">
            <RisingNichesBanner data={scoredNiches} onNicheClick={(nicheName) => setExpandedNiche(nicheName)} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12 relative z-10">
          <aside className="lg:col-span-3">
            <div className="sticky top-24 space-y-10">
              <FilterControls filters={filters} setFilters={setFilters} />
              <div className="p-6 bg-[#171717] rounded-lg border border-[#262626]">
                 <Controls weights={weights} setWeights={setWeights} onAnalyze={handleStartAnalysis} isLoading={isLoading} />
              </div>
            </div>
          </aside>

          <section className="lg:col-span-9">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader progress={progress} message={loadingMessage} />
              </div>
            ) : error ? (
              <div className="p-8 bg-red-500/5 border border-red-500/20 rounded-lg text-center animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </div>
                <h3 className="text-white font-black uppercase tracking-tight text-lg mb-2">Sync Interrupted</h3>
                <p className="text-red-400 text-sm mb-8 max-w-md mx-auto">{error}</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button onClick={handleStartAnalysis} className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all w-full sm:w-auto">Retry Synchronization</button>
                  {error.includes("Strategic Key Invalid") && (
                    <button onClick={handleKeySelection} className="bg-neutral-800 hover:bg-neutral-700 text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all border border-neutral-700 w-full sm:w-auto">Select Valid API Key</button>
                  )}
                </div>
              </div>
            ) : scoredNiches.length > 0 ? (
              <div className="animate-in fade-in duration-700">
                <div className="flex items-center justify-between mb-8 border-b border-[#262626] pb-4">
                  <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">
                    Audited {scoredNiches.length} {view === 'saved' ? 'Saved' : 'Active'} Opportunities
                  </h3>
                  <ExportButtons data={scoredNiches} />
                </div>
                {niches.some(n => n.status === 'hydrating' || n.status === 'discovered') && (
                  <div className="mb-6 p-4 bg-brand-orange/10 border border-brand-orange/20 rounded-xl flex items-center justify-between animate-in slide-in-from-top-2">
                    <div className="flex items-center space-x-3">
                       <div className="w-4 h-4 border-2 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
                       <span className="text-[10px] font-black text-brand-orange uppercase tracking-widest">Hydrating Strategic Nodes Parallelly...</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-bold italic">{loadingMessage}</span>
                  </div>
                )}
                <ResultsTable data={scoredNiches} expandedNiche={expandedNiche} setExpandedNiche={setExpandedNiche} savedNiches={savedNiches} onToggleSave={toggleSaveNiche} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center min-h-[400px] border border-dashed border-neutral-800 rounded-2xl">
                <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center mb-6">
                  <svg className="w-8 h-8 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 italic">Intelligence Standby</h3>
                <p className="text-neutral-500 text-center max-w-sm">Initiate ultra-velocity crawl with active {filters.price.max < 200 ? 'Entry' : 'Global'} filters.</p>
                <button onClick={handleStartAnalysis} className="mt-8 bg-brand-orange hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-md transition-all shadow-lg">Start Strategic Scan</button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;
