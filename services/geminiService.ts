
import { Type } from "@google/genai";
import type { Niche, ImageSize, StrategicAuditResult, GroundingSource, FilterState, ScoringWeights } from '../types';
import { geminiClient } from './geminiClient';

const discoverySchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      niche: { type: Type.STRING },
      description: { type: Type.STRING },
      averagePrice: { type: Type.NUMBER },
      demand: { type: Type.NUMBER },
      competition: { type: Type.NUMBER },
      trend: { type: Type.NUMBER },
      targetAudience: { type: Type.STRING },
      deliveryDifficulty: { type: Type.NUMBER },
    },
    required: ['niche', 'description', 'averagePrice', 'demand', 'competition', 'trend', 'targetAudience']
  }
};

const hydrationSchema = {
  type: Type.OBJECT,
  properties: {
    trendHistory: { type: Type.ARRAY, items: { type: Type.NUMBER } },
    scalabilityIndex: { type: Type.NUMBER },
    aiDisruptionRisk: { type: Type.NUMBER },
    gigTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
    gigDescription: { type: Type.STRING },
    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    faqs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { question: { type: Type.STRING }, answer: { type: Type.STRING } }
      }
    },
    battlePlan: { type: Type.STRING },
    competitorWeakness: { type: Type.STRING },
    competitionNote: { type: Type.STRING },
    marketingChannels: { type: Type.ARRAY, items: { type: Type.STRING } },
    painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
    strategicForecast: { type: Type.STRING },
    accessibilityScore: { type: Type.NUMBER },
    adSaturation: { type: Type.NUMBER },
    mobileEfficiency: { type: Type.NUMBER },
    recommendedTools: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          purpose: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['Free', 'Open Source', 'AI'] }
        }
      }
    },
    sopSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { phase: { type: Type.STRING }, actions: { type: Type.ARRAY, items: { type: Type.STRING } } }
      }
    },
    playbookInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
    cheatSheet: { type: Type.ARRAY, items: { type: Type.STRING } },
    productDesignSummary: { type: Type.STRING }
  }
};

const handleApiError = (error: any, context: string): never => {
  console.error(`Gemini API Error (${context}):`, error);
  const message = error?.message || "";
  
  if (message.includes("429") || message.includes("quota")) {
    throw new Error("RATE_LIMIT: Quota exceeded. The engine is cooling down. Please retry in 60 seconds or check your billing plan.");
  }
  
  throw new Error(`RESEARCH_FAILURE: ${message.substring(0, 100)}`);
};

export const discoverNicheNodes = async (
  query: string = '', 
  filters?: FilterState, 
  weights?: ScoringWeights
): Promise<Partial<Niche>[]> => {
  const minP = filters?.price.min ?? 0;
  const maxP = filters?.price.max ?? 2000;
  
  const prompt = `[SYSTEM: STRATEGIC_DISCOVERY_ENGINE]
  MISSION: Identify 5 hyper-specific Fiverr niches for 2026.
  STRICT CONSTRAINTS: 
  - Price Range: Exactly between $${minP} and $${maxP}.
  - Max Competition: ${filters?.competition.max || 10}/10.
  - Context: ${query || 'Emerging Digital Services'}.
  - Priority: ${weights?.demand && weights.demand > 8 ? 'Entry-Level Momentum' : 'High-Ticket Stability'}.

  OUTPUT RULES:
  1. SKIP INTROS. 
  2. Start directly with JSON.
  3. Ensure 'averagePrice' is a number between ${minP} and ${maxP}.`;

  try {
    const response = await geminiClient.generateContent({
      model: geminiClient.getDefaultModel('text'),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: discoverySchema,
        tools: [{ googleSearch: {} }],
        temperature: 0.15
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((n: any) => ({ ...n, status: 'discovered' }));
  } catch (error) {
    handleApiError(error, "discovery");
  }
};

export const hydrateNicheNode = async (niche: Partial<Niche>): Promise<Partial<Niche>> => {
  const prompt = `[SYSTEM: TACTICAL_SYNTHESIZER]
  MISSION: Full technical audit for "${niche.niche}".
  INSTRUCTION: No fluff. No meta-talk about "being an AI". 
  BATTLE PLAN: Actionable disruption tactic.
  SOPs: Technical execution steps using specific modern tools.
  OUTPUT: Strict JSON.`;

  try {
    const response = await geminiClient.generateContent({
      model: geminiClient.getDefaultModel('text'),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: hydrationSchema,
        temperature: 0.1
      }
    });

    const detailedData = JSON.parse(response.text || "{}");
    return { ...niche, ...detailedData, status: 'complete' };
  } catch (error) {
    if (error?.message?.includes("429")) throw error; // Let the hook handle 429
    return { ...niche, status: 'failed' };
  }
};

export const performDeepStrategicAudit = async (niche: string, targetAudience: string): Promise<StrategicAuditResult> => {
  const prompt = `[SYSTEM: FIELD_INTELLIGENCE_OPERATIVE]
  MISSION: Locational Arbitrage Audit for "${niche}".
  STRICT RULES:
  1. SKIP ALL INTROS. No "Here is..." or "As an operative...".
  2. START with "## 📍 LOCATION HUB ANALYSIS".
  3. Use Maps to find real business hubs. 
  4. Cite specific sources.`;

  try {
    const response = await geminiClient.generateContent({
      model: geminiClient.getDefaultModel('text'),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }]
      },
    });

    const sources: GroundingSource[] = [];
    response.candidates?.[0]?.groundingMetadata?.groundingChunks?.forEach((chunk: any) => {
      if (chunk.maps) sources.push({ title: chunk.maps.title, uri: chunk.maps.uri });
      else if (chunk.web) sources.push({ title: chunk.web.title, uri: chunk.web.uri });
    });

    return { text: response.text || "Intelligence node dark.", sources };
  } catch (error) {
    handleApiError(error, "deep-audit");
  }
};

export const fetchSearchSuggestions = async (query: string, currentNiches: string[]): Promise<string[]> => {
  const prompt = `Suggest 5 high-potential search terms for "${query}" on Fiverr. JSON array.`;
  try {
    const response = await geminiClient.generateContent({
      model: geminiClient.getDefaultModel('text'),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [];
  }
};

export const generateGigImage = async (nicheName: string, battlePlan: string, size: ImageSize): Promise<string> => {
  const prompt = `2026 Dark Tech Minimalist Gig Cover: "${nicheName}". Concept: ${battlePlan}. Glassmorphism style.`;
  try {
    const response = await geminiClient.generateContent({
      model: geminiClient.getDefaultModel('image'),
      contents: [{ parts: [{ text: prompt }] }],
      config: { imageConfig: { aspectRatio: "16:9", imageSize: size } }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error("Visual synthesize failed.");
  } catch (error: any) {
    handleApiError(error, "image-gen");
  }
};
