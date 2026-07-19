/**
 * useAnalyticsData.ts — React Query hooks for BI Analytics Center.
 */
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsSummary, getPredictionsList } from "@/services/analyticsService";

export const AN_KEYS = {
  summary: ["analytics", "summary"] as const,
  predictions: ["analytics", "predictions"] as const,
};

export const useAnalyticsSummaryQuery = () =>
  useQuery({ queryKey: AN_KEYS.summary, queryFn: getAnalyticsSummary, staleTime: 30_000 });

export const usePredictionsListQuery = () =>
  useQuery({ queryKey: AN_KEYS.predictions, queryFn: getPredictionsList, staleTime: 30_000 });
