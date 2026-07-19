/**
 * investigationService.ts — AI Forensic & Cyber Crime Investigation API
 */
import apiClient from "./apiClient";

export interface ForensicMetadata {
  file_hash_sha256: string;
  file_integrity_passed: boolean;
  camera_make?: string;
  camera_model?: string;
  gps_coordinates?: string;
  software_used?: string;
  creation_timestamp: string;
}

export interface RelatedCaseItem {
  id: string;
  case_number: string;
  similarity_percentage: number;
  matching_indicators: string[];
}

export interface AIReasoningResult {
  fraud_classification_reasoning: string;
  supporting_evidence_points: string[];
  identified_evidence_gaps: string[];
  alternative_possibilities: string[];
  confidence_percentage: number;
  recommended_next_step: string;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getForensicMetadata = (caseId: string, fileId: string) =>
  apiClient.get<ForensicMetadata>(`/investigations/${caseId}/evidence/${fileId}/forensics`).then(r => r.data);

export const getRelatedCases = (caseId: string) =>
  apiClient.get<RelatedCaseItem[]>(`/investigations/${caseId}/related`).then(r => r.data);

export const getAIReasoning = (caseId: string) =>
  apiClient.get<AIReasoningResult>(`/investigations/${caseId}/ai-reasoning`).then(r => r.data);

export const triggerForensicExtraction = (caseId: string, fileId: string) =>
  apiClient.post(`/investigations/${caseId}/evidence/${fileId}/forensics/extract`).then(r => r.data);
