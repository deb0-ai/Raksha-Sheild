/**
 * warRoomService.ts — Incident War Room & Collaboration API
 */
import apiClient from "./apiClient";

export interface WarRoomIncident {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium";
  active_investigators: number;
  unresolved_tasks: number;
  risk_index: number;
}

export interface TaskItem {
  id: string;
  title: string;
  assignee: string;
  status: "todo" | "in_progress" | "done";
  priority: "high" | "medium" | "low";
  deadline: string;
}

export interface PresenceUser {
  id: string;
  name: string;
  role: string;
  is_online: boolean;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getWarRoomIncidents = () =>
  apiClient.get<WarRoomIncident[]>("/war-room/incidents").then(r => r.data);

export const getWarRoomTasks = (incidentId: string) =>
  apiClient.get<TaskItem[]>(`/war-room/incidents/${incidentId}/tasks`).then(r => r.data);

export const getPresenceUsers = () =>
  apiClient.get<PresenceUser[]>("/war-room/presence").then(r => r.data);
