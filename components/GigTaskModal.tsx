
import React, { useState, useMemo } from 'react';
import type { ScoredNiche, ImageSize } from '../types';
import { generateGigImage } from '../services/geminiService';

interface GigTaskModalProps {
  niche: ScoredNiche | null;
  onClose: () => void;
  isOpen: boolean;
}

const CopyButton: React.FC<{ textToCopy: string; label?: string }> = ({ textToCopy, label = "Copy" }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className={`absolute top-2 right-2 text-[10px] font-black uppercase tracking-tighter px-2 py-1 rounded transition-all z-10 ${copied ? 'bg-brand-orange text-white shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 'bg-gray-700/80 hover:bg-brand-orange/80 text-gray-300'}`}
        >
            {copied ? 'Captured' : label}
        </button>
    );
};


export const GigTaskModal: React.FC<GigTaskModalProps> = ({ niche, onClose, isOpen }) => {
  const [activeTab, setActiveTab] = useState<'blueprint' | 'tactical' | 'sop'>('blueprint');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [imageError, setImageError] = useState<string | null>(null);

  const synthesizedTitles = useMemo(() => {
    if (!niche) return [];
    const { niche: nicheName, targetAudience, battlePlan } = niche;
    const cleanPlan = battlePlan.replace(/\.$/, '');
    const cleanAudience = targetAudience.replace(/\.$/, '');

    return [
      `Strategic ${nicheName} for ${cleanAudience} | ${cleanPlan} Model`,
      `Accelerate your ${cleanAudience} Growth with ${cleanPlan} Tactics`,
      `Advanced ${nicheName} Node Architecture | Agency Grade Service`
    ];
  }, [niche]);

  const handleGenerateImage = async () => {
    if (!niche) return;
    setIsGeneratingImage(true);
    setImageError(null);
    
    try {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }

      const url = await generateGigImage(niche.niche, niche.battlePlan, imageSize);
      setGeneratedImageUrl(url);
    } catch (err: any) {
      console.error("Image generation failed:", err);
      if (err.message === "KEY_RESET_REQUIRED") {
        setImageError("API Key session expired. Please re-select your key.");
        // @ts-ignore
        await window.aistudio.openSelectKey();
      } else {
        setImageError("Generation failed. High-fidelity images require a paid API key.");
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  if (!isOpen || !niche) return null;

  const structuredDescription = `
[THE CHALLENGE]
Most current 2026 providers in the ${niche.niche} space rely on generic automation that fails to address the unique needs of ${niche.targetAudience}. Major friction point: ${niche.painPoints[0]}.

[THE OPPORTUNITY]
In today's fast-moving market, static solutions lead to stagnation. Failing to integrate ${niche.painPoints[1] || 'current trends'} means lost revenue.

[THE STRATEGIC ADVANTAGE]
I provide a specialized ${niche.niche} framework focused on: ${niche.battlePlan}. 

[CORE DELIVERABLES]
${niche.gigDescription}

[WHY PARTNER WITH ME?]
I deliver ROI-focused transformations, not just tasks. My 2026 workflow is precision-tuned for ${niche.targetAudience}, bypassing common industry bottlenecks.
  `.trim();

  return (
    <div 
      className="fixed inset-0 bg-gray-950/90 backdrop-blur-md flex justify-center items-center z-50 transition-opacity p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-900 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-gray-700/50 w-full max-w-5xl transform transition-all max-h-[92vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-gray-800 p-6 bg-gray-900/80 backdrop-blur-md z-30">
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse"></div>
                <h2 className="text-xl font-black text-white tracking-tighter uppercase italic">Strategic Node Hub</h2>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-[0.2em] font-black">{niche.niche}</p>
          </div>
          <div className="flex bg-black/40 rounded-xl p-1 border border-white/5 mx-6">
            {(['blueprint', 'tactical', 'sop'] as const).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-brand-orange text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
              >
                {tab === 'blueprint' ? 'Fiverr Assets' : tab === 'tactical' ? 'Tactical Hub' : 'Agency SOPs'}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-3xl leading-none">&times;</button>
        </div>
        
        <div className="p-8 space-y-10 overflow-y-auto custom-scrollbar flex-1">
            
            {activeTab === 'blueprint' && (
              <div className="space-y-10 animate-in fade-in duration-500">
                {/* Visual Asset Section */}
                <section className="bg-neutral-800/20 border border-neutral-700/50 p-6 rounded-2xl">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                        <div className="flex items-center space-x-3">
                            <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center font-black text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </span>
                            <div className="flex flex-col">
                                <h3 className="font-black text-white text-lg uppercase tracking-tight leading-none">AI Visual Asset Generation</h3>
                                <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mt-1">2026 High-Fidelity Rendering</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                            <div className="flex flex-col space-y-2">
                                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest text-right">Target Resolution</label>
                                <div className="flex bg-gray-950 rounded-lg p-1 border border-gray-800 shadow-inner">
                                    {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                                        <button
                                            key={size}
                                            onClick={() => setImageSize(size)}
                                            className={`px-3 py-1.5 rounded text-[10px] font-black transition-all ${imageSize === size ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-500 hover:text-gray-300'}`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex flex-col space-y-2">
                                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest opacity-0">Action</label>
                                <button
                                    onClick={handleGenerateImage}
                                    disabled={isGeneratingImage}
                                    className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-gray-800 disabled:text-gray-600 text-white text-[10px] font-black px-6 py-2.5 rounded-lg uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/10 flex items-center space-x-2"
                                >
                                    {isGeneratingImage ? 'Synthesizing...' : 'Generate Cover'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="relative aspect-video bg-gray-950 rounded-xl overflow-hidden border border-gray-800 flex items-center justify-center group shadow-2xl">
                        {generatedImageUrl ? (
                            <>
                                <img src={generatedImageUrl} alt="AI Generated Gig Cover" className="w-full h-full object-cover animate-in fade-in duration-1000" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <a 
                                        href={generatedImageUrl} 
                                        download={`${niche.niche.replace(/\s+/g, '_')}_cover.png`}
                                        className="bg-white text-black px-6 py-2 rounded-lg font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
                                    >
                                        Download {imageSize} Master
                                    </a>
                                </div>
                            </>
                        ) : (
                            <div className="text-center p-8">
                                <svg className={`w-12 h-12 text-gray-800 mx-auto mb-4 ${isGeneratingImage ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {imageError ? (
                                    <p className="text-xs text-red-500 font-bold uppercase tracking-widest max-w-xs mx-auto">{imageError}</p>
                                ) : (
                                    <p className="text-xs text-gray-600 font-bold uppercase tracking-widest">
                                        {isGeneratingImage ? 'Synthesizing visual node structure...' : 'Visual Intelligence Module Standby'}
                                    </p>
                                )}
                            </div>
                        )}
                        {isGeneratingImage && (
                          <div className="absolute bottom-6 left-6 right-6">
                            <div className="h-1 w-full bg-gray-900 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 animate-progress"></div>
                            </div>
                          </div>
                        )}
                    </div>
                    <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest mt-4 text-center">
                      Note: High-fidelity (2K/4K) generation requires a personal paid API key selection.
                    </p>
                </section>

                <section>
                    <div className="flex items-center space-x-3 mb-5">
                        <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-orange/10 border border-brand-orange/30 text-brand-orange flex items-center justify-center font-black text-sm">01</span>
                        <h3 className="font-black text-white text-lg uppercase tracking-tight">Optimized Gig Titles</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        {[...(niche.gigTitles || []), ...synthesizedTitles].map((title, index) => (
                             <div key={index} className="relative p-5 pr-20 rounded-2xl border bg-gray-800/40 border-gray-700/50 hover:border-brand-orange/40 transition-all group shadow-inner">
                                <p className="text-sm font-bold text-gray-100 leading-tight">{title}</p>
                                <CopyButton textToCopy={title} />
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <div className="flex items-center space-x-3 mb-5">
                        <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-orange/10 border border-brand-orange/30 text-brand-orange flex items-center justify-center font-black text-sm">02</span>
                        <h3 className="font-black text-white text-lg uppercase tracking-tight">Persuasive Conversion Copy</h3>
                    </div>
                    <div className="relative bg-gray-800/40 p-6 pr-20 rounded-2xl border border-gray-700/50 shadow-inner group">
                        <div className="text-sm font-sans whitespace-pre-wrap leading-relaxed text-gray-300 italic">
                            {structuredDescription}
                        </div>
                        <CopyButton textToCopy={structuredDescription} label="Copy Strategy Copy" />
                    </div>
                </section>
              </div>
            )}

            {activeTab === 'tactical' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                <section>
                  <div className="flex items-center space-x-3 mb-6">
                      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-orange/10 border border-brand-orange/30 text-brand-orange flex items-center justify-center font-black text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                      </span>
                      <h3 className="font-black text-white text-lg uppercase tracking-tight">Free & Open Source Toolchain</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {niche.recommendedTools.map((tool, idx) => (
                      <div key={idx} className="bg-neutral-800/20 border border-neutral-700/50 p-5 rounded-2xl hover:border-brand-orange/40 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-black text-white">{tool.name}</span>
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${tool.type === 'AI' ? 'bg-brand-orange/10 text-brand-orange border-brand-orange/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                            {tool.type}
                          </span>
                        </div>
                        <p className="text-[10px] text-neutral-400 font-medium leading-relaxed">{tool.purpose}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <section>
                    <div className="flex items-center space-x-3 mb-6">
                        <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-orange/10 border border-brand-orange/30 text-brand-orange flex items-center justify-center font-black text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                        </span>
                        <h3 className="font-black text-white text-lg uppercase tracking-tight">Playbook Strategy</h3>
                    </div>
                    <div className="bg-gray-800/40 border border-gray-700/50 p-6 rounded-2xl space-y-3">
                      {niche.playbookInsights.map((insight, idx) => (
                        <div key={idx} className="flex space-x-3 text-xs text-neutral-300 font-medium italic">
                          <span className="text-brand-orange">•</span>
                          <span>{insight}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center space-x-3 mb-6">
                        <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center font-black text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </span>
                        <h3 className="font-black text-white text-lg uppercase tracking-tight">Cheat Sheet</h3>
                    </div>
                    <div className="bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-2xl grid grid-cols-1 gap-3">
                      {niche.cheatSheet.map((tip, idx) => (
                        <div key={idx} className="bg-black/20 p-3 rounded-lg border border-white/5 text-[11px] font-bold text-emerald-400">
                          {tip}
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {activeTab === 'sop' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-left-4 duration-500">
                <section>
                  <div className="flex items-center space-x-3 mb-8">
                      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-orange/10 border border-brand-orange/30 text-brand-orange flex items-center justify-center font-black text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                      </span>
                      <h3 className="font-black text-white text-lg uppercase tracking-tight">Agency SOP Workflow</h3>
                  </div>
                  <div className="space-y-6">
                    {niche.sopSteps.map((step, idx) => (
                      <div key={idx} className="relative pl-10 border-l border-neutral-800">
                        <div className="absolute left-[-17px] top-0 w-8 h-8 rounded-full bg-brand-orange border-4 border-gray-900 flex items-center justify-center text-[10px] font-black text-white italic">
                          {idx + 1}
                        </div>
                        <div className="bg-neutral-800/20 border border-neutral-700/50 p-6 rounded-2xl group hover:border-brand-orange/40 transition-all">
                          <h4 className="text-xs font-black text-brand-orange uppercase tracking-widest mb-4">{step.phase}</h4>
                          <ul className="space-y-3">
                            {step.actions.map((action, actionIdx) => (
                              <li key={actionIdx} className="flex items-start space-x-3 text-sm text-neutral-300 font-medium">
                                <svg className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="flex items-center space-x-3 mb-6">
                      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-500 flex items-center justify-center font-black text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      </span>
                      <h3 className="font-black text-white text-lg uppercase tracking-tight">Product Design Summary</h3>
                  </div>
                  <div className="bg-cyan-500/5 border border-cyan-500/20 p-6 rounded-2xl text-xs text-neutral-300 leading-relaxed italic font-medium">
                    {niche.productDesignSummary}
                  </div>
                </section>
              </div>
            )}
        </div>

        <div className="p-6 border-t border-gray-800 bg-gray-900 z-30">
          <button
            onClick={onClose}
            className="w-full bg-brand-orange hover:bg-orange-600 text-white font-black py-4 rounded-xl transition-all shadow-lg uppercase tracking-widest text-xs"
          >
            Acknowledge Blueprint
          </button>
        </div>
      </div>
      <style>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-progress {
          animation: progress 8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
