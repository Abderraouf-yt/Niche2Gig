
import React from 'react';

interface LoaderProps {
    progress: number;
    message?: string;
}

export const Loader: React.FC<LoaderProps> = ({ progress, message = "Analyzing Niches..." }) => {
  const isQuotaMessage = message.includes("Quota") || message.includes("Cooling");

  return (
    <div className="flex flex-col items-center justify-center space-y-8 w-full max-w-md p-10 bg-neutral-900/40 rounded-3xl border border-white/5 backdrop-blur-md">
      <div className="relative">
          <div className="w-28 h-28 border-4 border-brand-orange/10 border-solid rounded-full"></div>
          <div className="absolute inset-0 w-28 h-28 border-4 border-brand-orange border-t-transparent border-solid rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
              <svg className={`w-10 h-10 ${isQuotaMessage ? 'text-yellow-500' : 'text-brand-orange'} animate-pulse`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isQuotaMessage ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  )}
              </svg>
          </div>
      </div>
      
      <div className="text-center space-y-3">
        <p className="text-2xl font-black text-white tracking-tighter uppercase italic">
          {isQuotaMessage ? 'Engine Throttled' : 'Active Intelligence Scan'}
        </p>
        <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${isQuotaMessage ? 'bg-yellow-500/10 text-yellow-500' : 'bg-brand-orange/10 text-brand-orange'}`}>
          {message}
        </div>
      </div>

      <div className="w-full space-y-3">
          <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden border border-white/5">
            <div 
              className={`h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(249,115,22,0.5)] ${isQuotaMessage ? 'bg-yellow-500' : 'bg-brand-orange'}`} 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center px-1">
              <span className="text-[10px] text-neutral-600 font-black uppercase tracking-widest">Synthesis Delta</span>
              <span className={`text-xs font-black tabular-nums ${isQuotaMessage ? 'text-yellow-500' : 'text-brand-orange'}`}>{Math.round(progress)}%</span>
          </div>
      </div>
      
      <div className="p-4 bg-black/40 rounded-2xl border border-white/5 w-full">
          <p className="text-[9px] text-neutral-500 italic text-center leading-relaxed font-medium uppercase tracking-wider">
              {isQuotaMessage 
                ? "The API has requested a pause. We are executing a backoff strategy to ensure research continuity."
                : "Phase 1: Market Node Discovery Complete. Phase 2: Sequential Strategic Hydration in progress."}
          </p>
      </div>
    </div>
  );
};
