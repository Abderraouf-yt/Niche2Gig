
import React, { useState, useEffect, useRef } from 'react';
import { fetchSearchSuggestions } from '../services/geminiService';

interface SearchSectionProps {
  query: string;
  setQuery: (val: string) => void;
  activeNiches: string[];
}

export const SearchSection: React.FC<SearchSectionProps> = ({ query, setQuery, activeNiches }) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (query.length < 2) { setSuggestions([]); return; }

    timeoutRef.current = window.setTimeout(async () => {
      setIsSuggesting(true);
      try {
        const newSuggestions = await fetchSearchSuggestions(query, activeNiches);
        setSuggestions(newSuggestions);
      } catch (err) {
        console.error("Suggestions failed", err);
      } finally {
        setIsSuggesting(false);
      }
    }, 600);

    return () => { if (timeoutRef.current) window.clearTimeout(timeoutRef.current); };
  }, [query, activeNiches]);

  return (
    <div className="relative group max-w-2xl mx-auto z-40">
      <div className="relative">
        <input 
          type="text" 
          placeholder="Search for niches (e.g. ai-agent, automation, is:local)" 
          value={query} 
          onFocus={() => setShowSuggestions(true)} 
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} 
          onChange={(e) => setQuery(e.target.value)} 
          className="w-full bg-[#171717] border border-[#262626] rounded-lg py-4 pl-12 pr-12 text-white focus:outline-none focus:border-brand-orange transition-colors shadow-2xl" 
        />
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 group-focus-within:text-brand-orange transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        {isSuggesting && (
          <div className="absolute right-12 top-1/2 -translate-y-1/2">
            <svg className="animate-spin h-4 w-4 text-brand-orange" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}
      </div>

      {showSuggestions && (suggestions.length > 0 || isSuggesting) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#171717] border border-[#262626] rounded-lg shadow-2xl overflow-hidden animate-in slide-in-from-top-2 duration-200">
          <div className="p-3 border-b border-[#262626] bg-[#0d0d0d] flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Parallel Suggestions</span>
          </div>
          <div className="py-1">
            {suggestions.map((suggestion, idx) => (
              <button key={idx} onClick={() => { setQuery(suggestion); setShowSuggestions(false); }} className="w-full text-left px-4 py-3 text-sm text-neutral-300 hover:bg-[#262626] hover:text-white flex items-center space-x-3 transition-all group">
                <svg className="w-4 h-4 text-neutral-600 group-hover:text-brand-orange transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="truncate">{suggestion}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
