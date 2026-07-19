/**
 * useAIData.ts — React Query hooks for AI Scam Detection Workspace.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  analyzeText, analyzeURL, getAnalysisHistory, getThreatLibrary, getModelInsights,
} from "@/services/aiService";

export const AI_KEYS = {
  history: ["ai", "history"] as const,
  threats: (cat?: string) => ["ai", "threats", cat] as const,
  insights: ["ai", "insights"] as const,
};

export const useAnalyzeText = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: analyzeText,
    onSuccess: () => qc.invalidateQueries({ queryKey: AI_KEYS.history }),
  });
};

export const useAnalyzeURL = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: analyzeURL,
    onSuccess: () => qc.invalidateQueries({ queryKey: AI_KEYS.history }),
  });
};

export const useAnalysisHistory = () =>
  useQuery({ queryKey: AI_KEYS.history, queryFn: getAnalysisHistory, staleTime: 30_000 });

export const useThreatLibrary = (category?: string) =>
  useQuery({ queryKey: AI_KEYS.threats(category), queryFn: () => getThreatLibrary({ category }) });

export const useModelInsights = () =>
  useQuery({ queryKey: AI_KEYS.insights, queryFn: getModelInsights });
