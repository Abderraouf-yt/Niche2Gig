
import React, { useState } from 'react';

export const Header: React.FC = () => {
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (label: string) => {
    setNotification(`${label} Module Restricted: Alpha Access Required`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <header className="sticky top-0 z-[60] bg-[#0a0a0a]/80 backdrop-blur-md border-b border-[#262626]">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="flex items-center cursor-pointer" onClick={() => window.location.reload()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" rx="1.5" fill="#f97316"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5" fill="#f97316" fillOpacity="0.6"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5" fill="#f97316" fillOpacity="0.4"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#f97316" fillOpacity="0.8"/>
            </svg>
            <h1 className="ml-2 text-xl font-bold text-white tracking-tight flex items-center">
              Strat-Node
            </h1>
          </div>
          <div className="h-6 w-px bg-neutral-800 mx-2"></div>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-neutral-400">
            {['Market', 'Tactics', 'Pricing', 'Docs'].map(item => (
              <button 
                key={item} 
                onClick={() => showNotification(item)}
                className="hover:text-white transition-colors relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-brand-orange transition-all group-hover:w-full"></span>
              </button>
            ))}
          </nav>
        </div>
        
        <div className="flex items-center space-x-4">
          <button onClick={() => showNotification('Auth')} className="hidden sm:block text-sm font-semibold text-neutral-400 hover:text-white transition-colors">
            Login
          </button>
          <button onClick={() => showNotification('Hub')} className="bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors border border-neutral-700">
            Strategy Hub
          </button>
        </div>
      </div>
      
      {notification && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 bg-brand-orange text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-2xl animate-in fade-in slide-in-from-top-2">
          {notification}
        </div>
      )}
    </header>
  );
};
