/**
 * complaintService.ts — Central Complaint Management System API
 */
import apiClient from "./apiClient";

export type ComplaintStatus =
  | "New"
  | "Pending"
  | "Under Review"
  | "Under Investigation"
  | "Evidence Required"
  | "Resolved"
  | "Closed";

export type ComplaintPriority = "Low" | "Medium" | "High" | "Critical";

export interface SuspectDetails {
  name?: string;
  phone?: string;
  email?: string;
  website?: string;
  bank_account?: string;
  upi_id?: string;
  social_media?: string;
}

export interface Complaint {
  id: string;
  case_number: string;
  title: string;
  description: string;
  complaint_type: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  risk_score: number;
  city: string;
  state: string;
  incident_date: string;
  incident_time?: string;
  loss_amount?: number;
  created_at: string;
  updated_at: string;
  assigned_officer_id?: string;
  assigned_officer_name?: string;
  suspect_details?: SuspectDetails;
  progress_percentage: number;
  ai_confidence?: number;
  ai_suggested_actions?: string[];
  ai_recommended_dept?: string;
  ai_est_resolution_hours?: number;
  evidence_count: number;
}

export interface ComplaintFilters {
  page?: number;
  size?: number;
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
  complaint_type?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export interface CaseTimelineEvent {
  id: string;
  complaint_id: string;
  title: string;
  description: string;
  event_type: "complaint_submitted" | "ai_screening" | "officer_assigned" | "investigation_started" | "evidence_added" | "ai_rec_updated" | "case_closed" | "case_reopened" | "transfer";
  actor_name: string;
  created_at: string;
}

export interface ComplaintComment {
  id: string;
  complaint_id: string;
  author_name: string;
  author_role: string;
  comment: string;
  created_at: string;
}

export interface ComplaintEvidence {
  id: string;
  complaint_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  uploaded_by: string;
  uploaded_at: string;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getComplaints = (filters: ComplaintFilters = {}) =>
  apiClient.get<{ items: Complaint[]; total: number; pages: number }>("/complaints", { params: filters }).then(r => r.data);

export const getComplaintById = (id: string) =>
  apiClient.get<Complaint>(`/complaints/${id}`).then(r => r.data);

export const createComplaint = (payload: Partial<Complaint>) =>
  apiClient.post<Complaint>("/complaints", payload).then(r => r.data);

export const updateComplaint = (id: string, payload: Partial<Complaint>) =>
  apiClient.put<Complaint>(`/complaints/${id}`, payload).then(r => r.data);

export const deleteComplaint = (id: string) =>
  apiClient.delete(`/complaints/${id}`).then(r => r.data);

export const getComplaintTimeline = (id: string) =>
  apiClient.get<CaseTimelineEvent[]>(`/complaints/${id}/timeline`).then(r => r.data);

export const getComplaintComments = (id: string) =>
  apiClient.get<ComplaintComment[]>(`/complaints/${id}/comments`).then(r => r.data);

export const addComplaintComment = (id: string, comment: string) =>
  apiClient.post<ComplaintComment>(`/complaints/${id}/comments`, { comment }).then(r => r.data);

export const getComplaintEvidence = (id: string) =>
  apiClient.get<ComplaintEvidence[]>(`/complaints/${id}/evidence`).then(r => r.data);

export const uploadEvidenceFile = (id: string, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return apiClient.post<ComplaintEvidence>(`/complaints/${id}/evidence`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then(r => r.data);
};

export const assignCaseOfficer = (id: string, officerId: string) =>
  apiClient.patch<Complaint>(`/complaints/${id}/assign`, { officer_id: officerId }).then(r => r.data);

export const updateCaseStatus = (id: string, status: ComplaintStatus) =>
  apiClient.patch<Complaint>(`/complaints/${id}/status`, { status }).then(r => r.data);
