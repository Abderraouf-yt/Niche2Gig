
import { useMemo } from 'react';
import type { Niche, ScoringWeights, ScoredNiche, FilterState, ScoreBreakdown } from '../types';

export const useNicheScoring = (
  niches: Niche[],
  weights: ScoringWeights,
  filters: FilterState,
  searchQuery: string
) => {
  return useMemo<ScoredNiche[]>(() => {
    if (!niches.length) return [];
    
    let filtered = niches.filter(n => 
      n.averagePrice >= filters.price.min && n.averagePrice <= filters.price.max &&
      n.demand >= filters.demand.min && n.demand <= filters.demand.max &&
      n.competition >= filters.competition.min && n.competition <= filters.competition.max
    );

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(n => 
        n.niche.toLowerCase().includes(lowerQuery) || 
        n.description.toLowerCase().includes(lowerQuery) ||
        n.targetAudience.toLowerCase().includes(lowerQuery)
      );
    }

    if (!filtered.length) return [];

    const maxPrice = Math.max(...filtered.map(n => n.averagePrice), 1);
    const calculated = filtered.map(niche => {
      const d = niche.demand * weights.demand;
      const c = niche.competition * weights.competition;
      const p = (niche.averagePrice / maxPrice) * 10 * weights.averagePrice;
      const t = niche.trend * 10 * weights.trend;
      const s = niche.scalabilityIndex * weights.scalability;
      const raw = d + c + p + t + s;
      
      const breakdown: ScoreBreakdown = {
        demand: Math.max(0, d), 
        competition: Math.max(0, Math.abs(c)),
        price: Math.max(0, p), 
        trend: Math.max(0, t), 
        scalability: Math.max(0, s)
      };
      
      return { ...niche, score: raw, breakdown };
    });

    const scores = calculated.map(n => n.score);
    const minS = Math.min(...scores);
    const maxS = Math.max(...scores);
    
    return calculated.map(niche => ({
      ...niche,
      score: maxS > minS ? Math.round(((niche.score - minS) / (maxS - minS)) * 100) : 50
    })).sort((a, b) => b.score - a.score);
  }, [niches, weights, filters, searchQuery]);
};
