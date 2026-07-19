/**
 * graphService.ts — Neo4j Cyber Fraud Knowledge Graph API
 */
import apiClient from "./apiClient";

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  risk_score: number;
  cases_connected: number;
  properties?: Record<string, any>;
}

export interface GraphRelationship {
  id: string;
  source: string;
  target: string;
  type: string;
}

export interface GraphDataResponse {
  nodes: GraphNode[];
  edges: GraphRelationship[];
}

export interface FraudCluster {
  id: string;
  name: string;
  node_count: number;
  risk_score: number;
  mastermind_name?: string;
  state_nodes: string[];
}

// ─── API Functions ────────────────────────────────────────────────────────────

export const getFraudGraph = (params?: { search?: string; type?: string }) =>
  apiClient.get<GraphDataResponse>("/graph", { params }).then(r => r.data);

export const getGraphNodeDetails = (id: string) =>
  apiClient.get<GraphNode & { connections: number; timeline: any[] }>(`/graph/nodes/${id}`).then(r => r.data);

export const getShortestPath = (sourceId: string, targetId: string) =>
  apiClient.get<GraphDataResponse>(`/graph/path`, { params: { source: sourceId, target: targetId } }).then(r => r.data);

export const getFraudClusters = () =>
  apiClient.get<FraudCluster[]>("/graph/clusters").then(r => r.data);
