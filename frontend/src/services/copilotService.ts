/**
 * copilotService.ts — AI Copilot & Multimodal Assistant API
 */
import apiClient from "./apiClient";

export interface CopilotMessage {
  id: string;
  session_id: string;
  sender: "user" | "copilot";
  content: string;
  created_at: string;
  citations?: { title: string; source: string }[];
}

export interface CopilotSession {
  id: string;
  title: string;
  updated_at: string;
}

export interface KBArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const sendCopilotMessage = (sessionId: string, message: string) =>
  apiClient.post<CopilotMessage>(`/copilot/sessions/${sessionId}/messages`, { message }).then(r => r.data);

export const getCopilotSessions = () =>
  apiClient.get<CopilotSession[]>("/copilot/sessions").then(r => r.data);

export const getCopilotMessages = (sessionId: string) =>
  apiClient.get<CopilotMessage[]>(`/copilot/sessions/${sessionId}/messages`).then(r => r.data);

export const getKnowledgeBase = (params?: { search?: string }) =>
  apiClient.get<KBArticle[]>("/copilot/knowledge", { params }).then(r => r.data);
