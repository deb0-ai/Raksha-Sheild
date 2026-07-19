// Global TypeScript type definitions for Raksha Shield

export type UserRole = "Citizen" | "Police" | "Admin";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Complaint {
  id: string;
  case_number: string;
  title: string;
  description: string;
  complaint_type: string;
  scam_category: string;
  status: "Pending" | "In Progress" | "Under Investigation" | "Resolved" | "Closed";
  priority: "Low" | "Medium" | "High" | "Critical";
  risk_score: number;
  ai_status: string;
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
  phone_number?: string;
  email?: string;
  upi_id?: string;
  bank_account?: string;
  transaction_amount?: number;
  incident_date: string;
  created_at: string;
}

export interface ScamAnalysis {
  id: string;
  complaint_id: string;
  scam_type: string;
  risk_score: number;
  confidence: number;
  recommendation: string;
  keywords: string[];
  created_at: string;
}

export interface APIResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface DashboardStats {
  total_complaints: number;
  pending_complaints: number;
  resolved_complaints: number;
  high_risk_complaints: number;
  ai_processed: number;
  accuracy_rate: number;
}
