/**
 * analyticsService.ts — Business Intelligence Analytics & Predictive API
 */
import apiClient from "./apiClient";

export interface AnalyticsSummary {
  total_complaints: number;
  critical_cases: number;
  resolved_cases: number;
  money_lost_inr: number;
  money_recovered_inr: number;
}

export interface PredictionGrowthItem {
  scam_type: string;
  expected_growth_percentage: number;
  confidence_level: number;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getAnalyticsSummary = () =>
  apiClient.get<AnalyticsSummary>("/analytics/summary").then(r => r.data);

export const getPredictionsList = () =>
  apiClient.get<PredictionGrowthItem[]>("/analytics/predictions").then(r => r.data);
