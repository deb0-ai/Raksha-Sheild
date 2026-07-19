/**
 * adminService.ts — Raksha Shield Admin API Service Layer
 */
import apiClient from "./apiClient";

export interface AdminDashboardStats {
  total_complaints: number;
  total_citizens: number;
  police_officers: number;
  admins: number;
  states_connected: number;
  cities_covered: number;
  fraud_networks_detected: number;
  active_investigations: number;
  critical_alerts: number;
  ai_models_running: number;
  last_updated: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "Citizen" | "Police" | "Admin" | "Super Admin";
  status: "active" | "deactivated";
  department?: string;
  badge_number?: string;
  created_at: string;
}

export interface AdminRole {
  id: string;
  name: string;
  permissions: { module: string; read: boolean; write: boolean; delete: boolean }[];
  description: string;
}

export interface AdminDepartment {
  id: string;
  name: string;
  head_name: string;
  officers_count: number;
  cases_resolved: number;
  cases_active: number;
  efficiency_rating: number;
}

export interface AIModelMeta {
  id: string;
  name: string;
  version: string;
  accuracy: number;
  latency_ms: number;
  status: "active" | "inactive" | "degraded";
  last_trained: string;
}

export interface AuditLogItem {
  id: string;
  user_name: string;
  user_role: string;
  action: string;
  module: string;
  ip_address: string;
  timestamp: string;
  status: "success" | "failure";
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getAdminDashboardStats = () =>
  apiClient.get<AdminDashboardStats>("/admin/dashboard/stats").then(r => r.data);

export const getAdminUsers = (params?: { search?: string; role?: string; status?: string }) =>
  apiClient.get<AdminUser[]>("/admin/users", { params }).then(r => r.data);

export const createAdminUser = (payload: Partial<AdminUser>) =>
  apiClient.post<AdminUser>("/admin/users", payload).then(r => r.data);

export const updateAdminUser = (id: string, payload: Partial<AdminUser>) =>
  apiClient.patch<AdminUser>(`/admin/users/${id}`, payload).then(r => r.data);

export const deleteAdminUser = (id: string) =>
  apiClient.delete(`/admin/users/${id}`).then(r => r.data);

export const getAdminRoles = () =>
  apiClient.get<AdminRole[]>("/admin/roles").then(r => r.data);

export const getAdminDepartments = () =>
  apiClient.get<AdminDepartment[]>("/admin/departments").then(r => r.data);

export const getAIModels = () =>
  apiClient.get<AIModelMeta[]>("/admin/ai-models").then(r => r.data);

export const getAuditLogs = (params?: { search?: string; module?: string }) =>
  apiClient.get<AuditLogItem[]>("/admin/audit-logs", { params }).then(r => r.data);
