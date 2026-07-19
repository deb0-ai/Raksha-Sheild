/**
 * useGraphData.ts — React Query hooks for Neo4j Fraud Graph.
 */
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getFraudGraph, getGraphNodeDetails, getShortestPath, getFraudClusters,
} from "@/services/graphService";

export const GK = {
  graph: (filters: object) => ["graph", "data", filters] as const,
  node: (id: string) => ["graph", "node", id] as const,
  path: (src: string, tgt: string) => ["graph", "path", src, tgt] as const,
  clusters: ["graph", "clusters"] as const,
};

export const useFraudGraphQuery = (filters: { search?: string; type?: string } = {}) =>
  useQuery({ queryKey: GK.graph(filters), queryFn: () => getFraudGraph(filters) });

export const useGraphNode = (id: string) =>
  useQuery({ queryKey: GK.node(id), queryFn: () => getGraphNodeDetails(id), enabled: !!id });

export const useShortestPathQuery = (sourceId: string, targetId: string) =>
  useQuery({
    queryKey: GK.path(sourceId, targetId),
    queryFn: () => getShortestPath(sourceId, targetId),
    enabled: !!sourceId && !!targetId,
  });

export const useFraudClustersQuery = () =>
  useQuery({ queryKey: GK.clusters, queryFn: getFraudClusters });
