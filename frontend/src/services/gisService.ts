/**
 * gisService.ts — Geospatial Threat Intelligence Map API
 */
import apiClient from "./apiClient";

export interface MapIncident {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  crime_type: string;
  risk_score: number;
  city: string;
  state: string;
  created_at: string;
  status: string;
  loss_amount: number;
}

export interface ResourceUnit {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  type: "police_station" | "response_team" | "patrol";
  officers_count: number;
  status: "available" | "busy";
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getMapIncidents = (params?: { state?: string; crime_type?: string }) =>
  apiClient.get<MapIncident[]>("/gis/incidents", { params }).then(r => r.data);

export const getMapResources = () =>
  apiClient.get<ResourceUnit[]>("/gis/resources").then(r => r.data);
