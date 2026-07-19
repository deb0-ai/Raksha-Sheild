/**
 * aiService.ts — Raksha Shield AI Scam Analysis API
 */
import apiClient from "./apiClient";

export type AnalysisVerdict = "Safe" | "Suspicious" | "Fraud" | "High Risk" | "Critical";

export interface AIAnalysisResult {
  id: string;
  verdict: AnalysisVerdict;
  risk_score: number;
  confidence: number;
  scam_category: string;
  threat_level: "low" | "medium" | "high" | "critical";
  behavior_pattern: string;
  intent_detected: string;
  language: string;
  emotion: string;
  urgency_score: number;
  extracted_entities: { type: string; value: string }[];
  flagged_keywords: { word: string; reason: string; severity: "medium" | "high" | "critical" }[];
  recommendations: string[];
  suggested_actions: string[];
  related_campaign?: string;
  created_at: string;
}

export interface ThreatPattern {
  id: string;
  name: string;
  category: string;
  methodology: string;
  target_audience: string;
  threat_score: number;
  growth_rate: number;
  remediation_steps: string[];
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const analyzeText = (text: string) =>
  apiClient.post<AIAnalysisResult>("/ai/analyze/text", { text }).then(r => r.data);

export const analyzeURL = (url: string) =>
  apiClient.post<AIAnalysisResult>("/ai/analyze/url", { url }).then(r => r.data);

export const getAnalysisHistory = () =>
  apiClient.get<AIAnalysisResult[]>("/ai/history").then(r => r.data);

export const getThreatLibrary = (params?: { category?: string }) =>
  apiClient.get<ThreatPattern[]>("/ai/threat-library", { params }).then(r => r.data);

export const getModelInsights = () =>
  apiClient.get<{ model_name: string; accuracy: number; total_scans: number; version: string }[]>("/ai/model-insights").then(r => r.data);
