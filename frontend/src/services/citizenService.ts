/**
 * citizenService.ts
 * Raksha Shield — Citizen API Service Layer
 *
 * All paths are relative to the base URL in apiClient.
 * Never hardcode full URLs.
 */
import apiClient from "./apiClient";

// ─── Shared Types ─────────────────────────────────────────────────────────────

export type ComplaintStatus =
  | "Pending"
  | "In Progress"
  | "Under Investigation"
  | "Resolved"
  | "Closed"
  | "Rejected";

export type ComplaintPriority = "Low" | "Medium" | "High" | "Critical";

export type ComplaintType =
  | "UPI Fraud"
  | "Online Banking Fraud"
  | "Phishing"
  | "Job Fraud"
  | "Lottery Scam"
  | "Investment Fraud"
  | "Digital Arrest"
  | "Impersonation"
  | "Romance Scam"
  | "Counterfeit Currency"
  | "Social Media Fraud"
  | "OTP Fraud"
  | "Other";

export interface Complaint {
  id: string;
  case_number: string;
  title: string;
  description: string;
  complaint_type: ComplaintType;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  risk_score: number;
  city: string;
  state: string;
  phone_number?: string;
  email?: string;
  upi_id?: string;
  bank_account?: string;
  transaction_amount?: number;
  incident_date: string;
  created_at: string;
  updated_at: string;
  assigned_officer?: string;
  progress_percentage: number;
  ai_classification?: string;
  ai_confidence?: number;
  evidence_count: number;
}

export interface ComplaintCreateRequest {
  title: string;
  description: string;
  complaint_type: ComplaintType;
  incident_date: string;
  city: string;
  state: string;
  phone_number?: string;
  email?: string;
  upi_id?: string;
  bank_account?: string;
  transaction_amount?: number;
}

export interface DashboardStats {
  total_complaints: number;
  open_complaints: number;
  resolved_complaints: number;
  in_progress_complaints: number;
  safety_score: number;
  last_updated: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "critical";
  is_read: boolean;
  complaint_id?: string;
  created_at: string;
}

export interface ScamCheckRequest {
  text: string;
  sender?: string;
  platform?: string;
}

export interface ScamCheckResult {
  id: string;
  text: string;
  is_scam: boolean;
  scam_type?: string;
  risk_score: number;
  confidence: number;
  explanation: string;
  keywords: string[];
  recommendation: string;
  analyzed_at: string;
}

export interface CounterfeitScanResult {
  id: string;
  denomination: number;
  is_genuine: boolean;
  confidence: number;
  security_features_checked: number;
  security_features_passed: number;
  risk_level: "Low" | "Medium" | "High";
  details: { feature: string; passed: boolean; note: string }[];
  analyzed_at: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  city?: string;
  state?: string;
  is_verified: boolean;
  created_at: string;
  avatar_url?: string;
  notification_preferences: {
    email_notifications: boolean;
    sms_notifications: boolean;
    push_notifications: boolean;
    complaint_updates: boolean;
    safety_alerts: boolean;
  };
}

export interface SafetyTip {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  is_ai_generated: boolean;
  created_at: string;
}

export interface ScamAlert {
  id: string;
  title: string;
  description: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  fraud_type: string;
  region?: string;
  reported_count: number;
  created_at: string;
}

// ─── Dashboard API ────────────────────────────────────────────────────────────

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const { data } = await apiClient.get<DashboardStats>("/citizen/dashboard/stats");
  return data;
};

// ─── Complaint API ────────────────────────────────────────────────────────────

export const getMyComplaints = async (
  page = 1,
  size = 10,
  status?: ComplaintStatus
): Promise<{ items: Complaint[]; total: number; pages: number }> => {
  const { data } = await apiClient.get("/citizen/complaints", {
    params: { page, size, status },
  });
  return data;
};

export const getComplaintById = async (id: string): Promise<Complaint> => {
  const { data } = await apiClient.get<Complaint>(`/citizen/complaints/${id}`);
  return data;
};

export const createComplaint = async (
  payload: ComplaintCreateRequest
): Promise<Complaint> => {
  const { data } = await apiClient.post<Complaint>("/citizen/complaints", payload);
  return data;
};

export const uploadComplaintEvidence = async (
  complaintId: string,
  file: File
): Promise<{ file_url: string; file_name: string }> => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await apiClient.post(
    `/citizen/complaints/${complaintId}/evidence`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
};

// ─── Notifications API ────────────────────────────────────────────────────────

export const getMyNotifications = async (): Promise<Notification[]> => {
  const { data } = await apiClient.get<Notification[]>("/citizen/notifications");
  return data;
};

export const markNotificationRead = async (id: string): Promise<void> => {
  await apiClient.patch(`/citizen/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await apiClient.patch("/citizen/notifications/read-all");
};

// ─── Scam Checker API ─────────────────────────────────────────────────────────

export const checkScamText = async (
  payload: ScamCheckRequest
): Promise<ScamCheckResult> => {
  const { data } = await apiClient.post<ScamCheckResult>(
    "/citizen/scam-check",
    payload
  );
  return data;
};

export const getRecentScamChecks = async (): Promise<ScamCheckResult[]> => {
  const { data } = await apiClient.get<ScamCheckResult[]>("/citizen/scam-checks/recent");
  return data;
};

// ─── Counterfeit API ──────────────────────────────────────────────────────────

export const scanCounterfeit = async (
  file: File,
  denomination: number
): Promise<CounterfeitScanResult> => {
  const form = new FormData();
  form.append("image", file);
  form.append("denomination", String(denomination));
  const { data } = await apiClient.post<CounterfeitScanResult>(
    "/citizen/counterfeit/scan",
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
};

export const getRecentScans = async (): Promise<CounterfeitScanResult[]> => {
  const { data } = await apiClient.get<CounterfeitScanResult[]>("/citizen/counterfeit/recent");
  return data;
};

// ─── Safety Tips & Alerts ─────────────────────────────────────────────────────

export const getSafetyTips = async (): Promise<SafetyTip[]> => {
  const { data } = await apiClient.get<SafetyTip[]>("/citizen/safety-tips");
  return data;
};

export const getScamAlerts = async (): Promise<ScamAlert[]> => {
  const { data } = await apiClient.get<ScamAlert[]>("/citizen/scam-alerts");
  return data;
};

// ─── Profile API ──────────────────────────────────────────────────────────────

export const getMyProfile = async (): Promise<UserProfile> => {
  const { data } = await apiClient.get<UserProfile>("/citizen/profile");
  return data;
};

export const updateProfile = async (
  payload: Partial<UserProfile>
): Promise<UserProfile> => {
  const { data } = await apiClient.patch<UserProfile>("/citizen/profile", payload);
  return data;
};

export const changePassword = async (payload: {
  current_password: string;
  new_password: string;
}): Promise<{ message: string }> => {
  const { data } = await apiClient.post("/citizen/profile/change-password", payload);
  return data;
};
