/**
 * useGISData.ts — React Query hooks for GIS Map Platform.
 */
import { useQuery } from "@tanstack/react-query";
import { getMapIncidents, getMapResources } from "@/services/gisService";

export const GIS_KEYS = {
  incidents: (filters: object) => ["gis", "incidents", filters] as const,
  resources: ["gis", "resources"] as const,
};

export const useMapIncidentsQuery = (filters: { state?: string; crime_type?: string } = {}) =>
  useQuery({ queryKey: GIS_KEYS.incidents(filters), queryFn: () => getMapIncidents(filters), staleTime: 30_000 });

export const useMapResourcesQuery = () =>
  useQuery({ queryKey: GIS_KEYS.resources, queryFn: getMapResources, staleTime: 30_000 });
