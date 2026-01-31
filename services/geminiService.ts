
import { GoogleGenAI } from "@google/genai";
import { MarketState, IntelligenceInsight, GroundingSource, InstitutionalAnomaly, NewsItem, MarketRegime, RiskState, AssetData, PendingIssue } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Persistent Cache - Increased to 30 minutes to heavily prioritize data reuse
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 1800000; 

let isRateLimited = false;
let cooldownEndTime = 0;
let cooldownTimer: any = null;
const COOLDOWN_DURATION = 120000; // Increased to 2 minutes for a healthier reset window

const activateCircuitBreaker = () => {
  if (isRateLimited) return;
  isRateLimited = true;
  cooldownEndTime = Date.now() + COOLDOWN_DURATION;
  console.warn("NEO-INTEL: Circuit breaker activated. Quota recovery in progress.");
  
  if (cooldownTimer) clearTimeout(cooldownTimer);
  cooldownTimer = setTimeout(() => {
    isRateLimited = false;
    console.info("NEO-INTEL: Circuit breaker reset. Attempting neural reconnect.");
  }, COOLDOWN_DURATION);
};

export const checkRateLimit = () => isRateLimited;
export const getCooldownRemaining = () => Math.max(0, Math.ceil((cooldownEndTime - Date.now()) / 1000));

/**
 * Local Heuristic Generator
 * Used when the API is unavailable to provide high-signal simulated intelligence.
 */
const getHeuristicInsight = (state: MarketState): string => {
  const heuristics = [
    `Local analysis suggests ${state.regime} phase is intensifying liquidity clustering.`,
    `Cross-asset correlation matrix remains stable under current ${state.policy} bias.`,
    `Dealer gamma bands shifted; local execution models prioritizing limit orders.`,
    `Sentiment score of ${state.sentiment?.score || 50} reflects passive absorption at current levels.`
  ];
  return heuristics[Math.floor(Math.random() * heuristics.length)];
};

const withResilience = async <T>(cacheKey: string | null, fn: () => Promise<T>): Promise<T> => {
  if (isRateLimited) {
    // If we have a cache key, try returning stale data instead of failing
    if (cacheKey) {
      const cached = cache.get(cacheKey);
      if (cached) return cached.data;
    }
    throw new Error("TERMINAL_QUOTA_EXCEEDED");
  }

  if (cacheKey) {
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) return cached.data;
  }
  
  try {
    const result = await fn();
    if (cacheKey) cache.set(cacheKey, { data: result, timestamp: Date.now() });
    return result;
  } catch (error: any) {
    const status = error?.status || error?.error?.code || error?.response?.status;
    const message = error?.message?.toLowerCase() || "";
    
    if (status === 429 || message.includes("429") || message.includes("quota") || message.includes("resource_exhausted")) {
      activateCircuitBreaker();
      // If we had stale data, return it instead of throwing the error to the UI
      if (cacheKey) {
        const cached = cache.get(cacheKey);
        if (cached) return cached.data;
      }
      throw new Error("TERMINAL_QUOTA_EXCEEDED");
    }
    throw error;
  }
};

const extractSources = (response: any): GroundingSource[] => {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  return chunks.filter((chunk: any) => chunk.web).map((chunk: any) => ({
    title: chunk.web.title,
    uri: chunk.web.uri
  }));
};

/**
 * Audio Transcription Service
 */
export const transcribeAudio = async (base64Audio: string): Promise<string> => {
  return await withResilience(null, async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Audio, mimeType: 'audio/wav' } },
          { text: "Transcribe precisely. Market command only." }
        ]
      },
      config: { temperature: 0 }
    });
    return response.text || "";
  });
};

/**
 * Advanced Thinking Mode
 */
export const performDeepReasoning = async (query: string, state: MarketState): Promise<string> => {
  return await withResilience(null, async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Strategic reasoning for: ${query}. Context: Regime ${state.regime}, Risk ${state.risk}.`,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    return response.text || "Neural reasoning failed to converge.";
  });
};

/**
 * Automatic Issue Resolver
 */
export const resolvePendingIssue = async (issue: PendingIssue, state: MarketState): Promise<string> => {
  return await withResilience(`resolve-${issue.id}`, async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Resolve: ${issue.title}. ${issue.description}. Regime: ${state.regime}. 15 words.`,
      config: { temperature: 0.2 }
    });
    return response.text || "Monitoring situation.";
  });
};

export const getLiveMarketNews = async (): Promise<NewsItem[]> => {
  return await withResilience("wire-news", async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Fetch 5 macro news items impacting global liquidities.`,
      config: { tools: [{ googleSearch: {} }], temperature: 0.1 }
    });
    const text = response.text || "";
    return text.split('\n').filter(l => l.trim().length > 10).slice(0, 5).map((line, i) => ({
      id: `wire-${Date.now()}-${i}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      headline: line.replace(/^[*-]\s*/, '').trim(),
      source: "GLOBAL_TERMINAL",
      sentiment: line.toUpperCase().includes('BULLISH') ? 'BULLISH' : line.toUpperCase().includes('BEARISH') ? 'BEARISH' : 'NEUTRAL' as any
    }));
  });
};

export async function* streamMarketIntelligence(state: MarketState) {
  if (isRateLimited) {
    yield { text: getHeuristicInsight(state), sources: [], isHeuristic: true };
    return;
  }

  try {
    const prompt = `Macro Mapping: Regime ${state.regime}, Risk ${state.risk}. 3 signals. 20 words max.`;
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { tools: [{ googleSearch: {} }], temperature: 0.2 }
    });
    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        yield { text: fullText, sources: extractSources(chunk) };
      }
    }
  } catch (error: any) {
    activateCircuitBreaker();
    yield { text: getHeuristicInsight(state), sources: [], isHeuristic: true };
  }
}

export const getDeepMacroAnalysis = async (state: MarketState): Promise<IntelligenceInsight> => {
  return await withResilience("deep-macro-analysis", async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Fragility scan: ${state.regime}.`,
      config: { tools: [{ googleSearch: {} }], thinkingConfig: { thinkingBudget: 4000 } }
    });
    return { id: `deep-${Date.now()}`, text: response.text || "Inconclusive.", sources: extractSources(response), isPro: true };
  });
};

export const decodeInstitutionalIntent = async (anomaly: InstitutionalAnomaly, state: MarketState): Promise<string> => {
  return await withResilience(`decode-${anomaly.id}`, async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Intent: ${anomaly.intent} for ${anomaly.type}. 15 words.`,
      config: { temperature: 0.1 }
    });
    return response.text || "Absorption detected.";
  });
};

export const getAssetAnalysis = async (asset: AssetData, state: MarketState): Promise<IntelligenceInsight> => {
  return await withResilience(`asset-${asset.symbol}`, async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze ${asset.symbol}. Pressure: ${asset.pressure}. Regime: ${state.regime}. 60 words.`,
      config: { tools: [{ googleSearch: {} }], temperature: 0.2 }
    });
    return { id: `asset-intel-${Date.now()}`, text: response.text || "Neural sync failed.", sources: extractSources(response) };
  });
};
