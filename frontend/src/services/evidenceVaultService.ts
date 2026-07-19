/**
 * evidenceVaultService.ts — Digital Evidence Vault API
 */
import apiClient from "./apiClient";

export interface EvidenceItem {
  id: string;
  filename: string;
  category: string;
  file_size: number;
  uploaded_by: string;
  uploaded_at: string;
  sha256_hash: string;
  integrity_passed: boolean;
}

export interface CustodyTimelineItem {
  id: string;
  event: string;
  timestamp: string;
  officer_name: string;
  role: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  officer_name: string;
  timestamp: string;
  ip_address: string;
  details: string;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getEvidenceVaultList = (caseId: string) =>
  apiClient.get<EvidenceItem[]>(`/evidence/${caseId}/vault`).then(r => r.data);

export const getCustodyTimeline = (caseId: string, fileId: string) =>
  apiClient.get<CustodyTimelineItem[]>(`/evidence/${caseId}/files/${fileId}/custody`).then(r => r.data);

export const getAuditLogsList = (params?: { search?: string }) =>
  apiClient.get<AuditLogItem[]>("/evidence/audit-logs", { params }).then(r => r.data);
