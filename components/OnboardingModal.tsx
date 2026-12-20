
import React, { useState } from 'react';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

const steps = [
  {
    title: "Strategic Tuning",
    description: "Adjust the weighting of market signals. Want higher demand but willing to face more competition? Slide the weights to prioritize what matters for your agency.",
    icon: (
      <svg className="w-8 h-8 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    )
  },
  {
    title: "High-Velocity Scan",
    description: "Our 2026 protocol crawls global search nodes to find under-served niches. Press 'Sync Market Data' to initiate a deep-intelligence audit of the Fiverr ecosystem.",
    icon: (
      <svg className="w-8 h-8 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  },
  {
    title: "Precision Filtering",
    description: "Target specific market tiers using the sidebar. Filter by price entry, market velocity, and ownership status to narrow down your next strategic move.",
    icon: (
      <svg className="w-8 h-8 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
    )
  },
  {
    title: "Master Blueprints",
    description: "Click any niche to reveal its High-Fidelity score. Access full Battle Plans, AI-generated visuals, and strategic forecasts to dominate your chosen sector.",
    icon: (
      <svg className="w-8 h-8 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    )
  }
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex justify-center items-center z-[100] p-4 animate-in fade-in duration-500">
      <div className="bg-[#171717] rounded-3xl border border-[#262626] w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        <div className="p-8 md:p-12 text-center">
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-2xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center animate-bounce">
              {step.icon}
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <span className="text-[10px] font-black text-brand-orange uppercase tracking-[0.3em]">Protocol Phase 0{currentStep + 1}</span>
            </div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">{step.title}</h2>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-sm mx-auto font-medium">
              {step.description}
            </p>
          </div>
        </div>

        <div className="px-8 pb-12 flex flex-col items-center space-y-8">
          <div className="flex space-x-2">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1 rounded-full transition-all duration-300 ${idx === currentStep ? 'w-8 bg-brand-orange' : 'w-2 bg-neutral-800'}`} 
              />
            ))}
          </div>

          <button
            onClick={() => isLastStep ? onComplete() : setCurrentStep(prev => prev + 1)}
            className="w-full bg-brand-orange hover:bg-orange-600 text-white font-black py-5 rounded-2xl transition-all shadow-lg shadow-brand-orange/20 uppercase tracking-[0.2em] text-xs flex items-center justify-center space-x-3 group"
          >
            <span>{isLastStep ? 'Initialize Interface' : 'Continue Synchronization'}</span>
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>

        <div className="bg-[#0d0d0d] p-4 border-t border-[#262626] flex justify-between items-center px-8">
          <span className="text-[10px] text-neutral-600 font-bold uppercase tracking-widest">Strat-Node v8.0-Alpha</span>
          <button 
            onClick={onComplete}
            className="text-[10px] text-neutral-500 hover:text-white font-black uppercase tracking-widest transition-colors"
          >
            Skip Orientation
          </button>
        </div>
      </div>
    </div>
  );
};
