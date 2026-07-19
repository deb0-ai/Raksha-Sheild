/**
 * policeService.ts — Raksha Shield Police API Service Layer
 * All endpoints relative to apiClient base URL.
 * No URL hardcoding. No dummy data.
 */
import apiClient from "./apiClient";

// ─── Shared Enums / Types ─────────────────────────────────────────────────────

export type CaseStatus =
  | "Pending"
  | "Under Investigation"
  | "AI Reviewing"
  | "Evidence Collection"
  | "Completed"
  | "Rejected";

export type CasePriority = "Low" | "Medium" | "High" | "Critical";
export type AlertSeverity = "info" | "warning" | "high" | "critical";

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface PoliceDashboardStats {
  total_complaints: number;
  critical_cases: number;
  active_investigations: number;
  resolved_today: number;
  active_officers: number;
  ai_investigations_running: number;
  fraud_networks_detected: number;
  avg_resolution_hours: number;
  last_updated: string;
}

export interface SystemHealth {
  api: "healthy" | "degraded" | "down";
  database: "healthy" | "degraded" | "down";
  neo4j: "healthy" | "degraded" | "down";
  gemini: "healthy" | "degraded" | "down";
  websocket: "healthy" | "degraded" | "down";
  last_checked: string;
}

// ─── Cases ────────────────────────────────────────────────────────────────────

export interface PoliceCase {
  id: string;
  case_number: string;
  title: string;
  description: string;
  complaint_type: string;
  status: CaseStatus;
  priority: CasePriority;
  risk_score: number;
  city: string;
  state: string;
  incident_date: string;
  created_at: string;
  updated_at: string;
  assigned_officer_id?: string;
  assigned_officer_name?: string;
  ai_classification?: string;
  ai_confidence?: number;
  evidence_count: number;
  transaction_amount?: number;
  phone_number?: string;
  upi_id?: string;
  bank_account?: string;
  progress_percentage: number;
  tags?: string[];
  related_cases?: string[];
}

export interface CasesResponse {
  items: PoliceCase[];
  total: number;
  pages: number;
  page: number;
}

export interface CaseFilters {
  page?: number;
  size?: number;
  status?: CaseStatus;
  priority?: CasePriority;
  complaint_type?: string;
  state?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  assigned_to_me?: boolean;
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

export interface LiveAlert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  alert_type: "new_complaint" | "fraud_cluster" | "repeat_offender" | "counterfeit" | "ai_flag" | "system";
  case_id?: string;
  case_number?: string;
  region?: string;
  is_read: boolean;
  created_at: string;
}

// ─── Investigation ────────────────────────────────────────────────────────────

export interface InvestigationNote {
  id: string;
  case_id: string;
  officer_name: string;
  note: string;
  note_type: "observation" | "evidence" | "suspect" | "action" | "ai_insight";
  created_at: string;
}

export interface Evidence {
  id: string;
  case_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  uploaded_by: string;
  uploaded_at: string;
  ai_analysis?: string;
}

// ─── AI Investigation ─────────────────────────────────────────────────────────

export interface AIInvestigationResult {
  case_id: string;
  case_number: string;
  status: "pending" | "running" | "completed" | "failed";
  risk_score: number;
  fraud_type: string;
  confidence: number;
  summary: string;
  key_entities: { type: string; value: string; risk: number }[];
  suggested_actions: string[];
  related_cases: { case_number: string; similarity: number; reason: string }[];
  evidence_gaps: string[];
  recommended_officer?: string;
  started_at: string;
  completed_at?: string;
}

// ─── Fraud Graph ──────────────────────────────────────────────────────────────

export interface FraudNode {
  id: string;
  label: string;
  type: "phone" | "upi" | "bank" | "email" | "person" | "network";
  risk_score: number;
  case_ids: string[];
  occurrence_count: number;
}

export interface FraudEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  weight: number;
}

export interface FraudGraphData {
  nodes: FraudNode[];
  edges: FraudEdge[];
  clusters: { id: string; label: string; node_ids: string[]; risk_level: string }[];
}

// ─── Heatmap ─────────────────────────────────────────────────────────────────

export interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number;
  city: string;
  state: string;
  complaint_type?: string;
  count: number;
}

export interface HeatmapData {
  points: HeatmapPoint[];
  total_complaints: number;
  date_range: { from: string; to: string };
}

// ─── Officers ─────────────────────────────────────────────────────────────────

export interface Officer {
  id: string;
  name: string;
  badge_number: string;
  rank: string;
  department: string;
  email: string;
  phone: string;
  status: "active" | "on_leave" | "inactive";
  active_cases: number;
  resolved_cases: number;
  avg_resolution_days: number;
  efficiency_score: number;
  ai_accuracy?: number;
  joined_at: string;
  last_active: string;
  specialization?: string[];
}

export interface OfficerPerformanceStats {
  officer: Officer;
  weekly_resolutions: number[];
  case_type_breakdown: { type: string; count: number }[];
  monthly_trend: { month: string; resolved: number; assigned: number }[];
}

// ─── Reports ─────────────────────────────────────────────────────────────────

export interface Report {
  id: string;
  title: string;
  report_type: "case_summary" | "fraud_network" | "prediction" | "officer_performance" | "monthly";
  generated_by: string;
  generated_at: string;
  case_id?: string;
  file_url?: string;
  status: "generating" | "ready" | "failed";
  detail_level: "citizen" | "officer" | "admin";
  file_size?: number;
}

// ─── Prediction ───────────────────────────────────────────────────────────────

export interface FraudPrediction {
  fraud_type: string;
  predicted_cases_next_30d: number;
  confidence: number;
  trend: "rising" | "stable" | "declining";
  hotspot_states: string[];
  risk_level: "Low" | "Medium" | "High" | "Critical";
  growth_rate: number;
}

export interface PredictionResponse {
  generated_at: string;
  model_version: string;
  overall_risk_index: number;
  predictions: FraudPrediction[];
  emerging_threats: { threat: string; probability: number; estimated_start: string }[];
  recommendations: string[];
}

// ─── Counterfeit ─────────────────────────────────────────────────────────────

export interface CounterfeitCase {
  id: string;
  case_number?: string;
  denomination: number;
  is_genuine: boolean;
  confidence: number;
  risk_level: "Low" | "Medium" | "High";
  city?: string;
  state?: string;
  submitted_by?: string;
  image_url?: string;
  security_features_passed: number;
  security_features_checked: number;
  details: { feature: string; passed: boolean; note: string }[];
  created_at: string;
}

// ─── API Functions ────────────────────────────────────────────────────────────

// Dashboard
export const getPoliceDashboardStats = () =>
  apiClient.get<PoliceDashboardStats>("/police/dashboard/stats").then(r => r.data);

export const getSystemHealth = () =>
  apiClient.get<SystemHealth>("/police/system/health").then(r => r.data);

// Cases
export const getPoliceCases = (filters: CaseFilters = {}) =>
  apiClient.get<CasesResponse>("/police/cases", { params: filters }).then(r => r.data);

export const getPoliceCaseById = (id: string) =>
  apiClient.get<PoliceCase>(`/police/cases/${id}`).then(r => r.data);

export const assignOfficer = (caseId: string, officerId: string) =>
  apiClient.patch(`/police/cases/${caseId}/assign`, { officer_id: officerId }).then(r => r.data);

export const updateCaseStatus = (caseId: string, status: CaseStatus) =>
  apiClient.patch(`/police/cases/${caseId}/status`, { status }).then(r => r.data);

export const addInvestigationNote = (caseId: string, note: string, noteType: string) =>
  apiClient.post<InvestigationNote>(`/police/cases/${caseId}/notes`, { note, note_type: noteType }).then(r => r.data);

export const getCaseNotes = (caseId: string) =>
  apiClient.get<InvestigationNote[]>(`/police/cases/${caseId}/notes`).then(r => r.data);

export const getCaseEvidence = (caseId: string) =>
  apiClient.get<Evidence[]>(`/police/cases/${caseId}/evidence`).then(r => r.data);

// Alerts
export const getLiveAlerts = (limit = 20) =>
  apiClient.get<LiveAlert[]>("/police/alerts", { params: { limit } }).then(r => r.data);

export const markAlertRead = (id: string) =>
  apiClient.patch(`/police/alerts/${id}/read`).then(r => r.data);

export const markAllAlertsRead = () =>
  apiClient.patch("/police/alerts/read-all").then(r => r.data);

// AI Investigation
export const getAIInvestigation = (caseId: string) =>
  apiClient.get<AIInvestigationResult>(`/police/ai/investigate/${caseId}`).then(r => r.data);

export const triggerAIInvestigation = (caseId: string) =>
  apiClient.post<AIInvestigationResult>(`/police/ai/investigate/${caseId}`).then(r => r.data);

export const getAIQueue = () =>
  apiClient.get<AIInvestigationResult[]>("/police/ai/queue").then(r => r.data);

// Fraud Graph
export const getFraudGraph = (params?: { case_id?: string; depth?: number; min_connections?: number }) =>
  apiClient.get<FraudGraphData>("/police/fraud-graph", { params }).then(r => r.data);

// Heatmap
export const getHeatmapData = (params?: {
  date_from?: string; date_to?: string;
  state?: string; complaint_type?: string;
}) =>
  apiClient.get<HeatmapData>("/police/heatmap", { params }).then(r => r.data);

// Officers
export const getAllOfficers = () =>
  apiClient.get<Officer[]>("/police/officers").then(r => r.data);

export const getOfficerPerformance = (officerId: string) =>
  apiClient.get<OfficerPerformanceStats>(`/police/officers/${officerId}/performance`).then(r => r.data);

// Reports
export const getReports = () =>
  apiClient.get<Report[]>("/police/reports").then(r => r.data);

export const generateReport = (payload: {
  case_id?: string;
  report_type: Report["report_type"];
  detail_level: Report["detail_level"];
}) =>
  apiClient.post<Report>("/police/reports/generate", payload).then(r => r.data);

// Predictions
export const getPredictions = () =>
  apiClient.get<PredictionResponse>("/police/predictions").then(r => r.data);

// Counterfeit
export const getCounterfeitCases = (params?: { page?: number; size?: number; is_genuine?: boolean }) =>
  apiClient.get<{ items: CounterfeitCase[]; total: number }>("/police/counterfeit", { params }).then(r => r.data);
