
import { useState, useCallback, useRef } from 'react';
import { discoverNicheNodes, hydrateNicheNode } from '../services/geminiService';
import type { Niche, FilterState, ScoringWeights } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useNicheDiscovery = () => {
  const [niches, setNiches] = useState<Niche[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const startAnalysis = useCallback(async (
    query: string = '', 
    filters?: FilterState, 
    weights?: ScoringWeights
  ) => {
    setIsLoading(true);
    setError(null);
    setProgress(5);
    setLoadingMessage('Activating Global Discovery Nodes...');
    
    // Reset abort controller for a new run
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();

    try {
      // STAGE 1: Discovery (Fast - sub 5s)
      const basicNodes = await discoverNicheNodes(query, filters, weights);
      
      if (!basicNodes || basicNodes.length === 0) {
        setError("Market Silence. No strategic nodes found for this tier. Try broadening filters.");
        setIsLoading(false);
        return;
      }

      const placeholders = basicNodes.map(node => ({
        ...node,
        status: 'discovered',
        trendHistory: [50, 50, 50, 50, 50, 50],
        scalabilityIndex: 5,
        aiDisruptionRisk: 5,
        deliveryDifficulty: node.deliveryDifficulty || 5,
        gigTitles: [],
        keywords: [],
        faqs: [],
        battlePlan: 'Awaiting tactical synthesis...',
        recommendedTools: [],
        sopSteps: [],
        playbookInsights: [],
        cheatSheet: [],
        marketingChannels: [],
        painPoints: []
      } as Niche));
      
      setNiches(placeholders);
      setProgress(100);
      setLoadingMessage('Nodes Identified. Entering Sequential Research Phase...');

      // STAGE 2: Serial Hydration (Respecting 429 Quota via Service Layer Retry)
      for (let i = 0; i < placeholders.length; i++) {
        const p = placeholders[i];
        setNiches(prev => prev.map(n => n.niche === p.niche ? { ...n, status: 'hydrating' } : n));
        setLoadingMessage(`Synthesizing Node ${i + 1}/${placeholders.length}: ${p.niche}`);

        try {
          const enriched = await hydrateNicheNode(p);
          setNiches(prev => prev.map(n => n.niche === p.niche ? { ...n, ...enriched, status: 'complete' } : n));
          // Add a small breather between requests to stay under RPM limits
          await delay(1200); 
        } catch (e: any) {
          setNiches(prev => prev.map(n => n.niche === p.niche ? { ...n, status: 'failed' } : n));
        }
      }

      setLoadingMessage('Market Intelligence Sync Complete.');
      setIsLoading(false);

    } catch (err: any) {
      const errorMsg = err.message || 'Intelligence Failure.';
      setError(errorMsg);
      if (err.isAuthError) {
        (setError as any).isAuthError = true;
      }
      setIsLoading(false);
    }
  }, []);

  return { niches, isLoading, error, progress, loadingMessage, startAnalysis };
};
