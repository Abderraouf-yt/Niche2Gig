
export interface Niche {
  niche: string;
  description: string;
  averagePrice: number;
  demand: number;
  competition: number;
  trend: number;
  trendHistory: number[];
  scalabilityIndex: number;
  aiDisruptionRisk: number;
  deliveryDifficulty: number;
  gigTitles: string[];
  gigDescription: string;
  keywords: string[];
  faqs: { question: string; answer: string }[];
  battlePlan: string;
  competitorWeakness: string;
  competitionNote: string;
  targetAudience: string;
  marketingChannels: string[];
  painPoints: string[];
  strategicForecast: string;
  recommendedTools: { name: string; purpose: string; type: 'Free' | 'Open Source' | 'AI' }[];
  sopSteps: { phase: string; actions: string[] }[];
  playbookInsights: string[];
  cheatSheet: string[];
  productDesignSummary: string;
  accessibilityScore: number; 
  adSaturation: number; 
  mobileEfficiency: number;
  // Research Status Flags
  status?: 'discovered' | 'hydrating' | 'complete' | 'failed';
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface StrategicAuditResult {
  text: string;
  sources: GroundingSource[];
}

export interface ScoreBreakdown {
  demand: number;
  competition: number;
  price: number;
  trend: number;
  scalability: number;
}

export interface ScoredNiche extends Niche {
  score: number;
  breakdown: ScoreBreakdown;
}

export type NicheGoal = 'balanced' | 'quick-start' | 'high-ticket' | 'trend-hunter' | 'ai-hybrid' | 'custom';

export interface ScoringWeights {
  demand: number;
  competition: number;
  averagePrice: number;
  trend: number;
  scalability: number;
}

export interface FilterState {
  price: { min: number; max: number };
  demand: { min: number; max: number };
  competition: { min: number; max: number };
}

export type ImageSize = '1K' | '2K' | '4K';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

