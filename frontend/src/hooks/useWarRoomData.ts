/**
 * useWarRoomData.ts — React Query hooks for Incident War Room.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getWarRoomIncidents, getWarRoomTasks, getPresenceUsers,
} from "@/services/warRoomService";

export const WR_KEYS = {
  incidents: ["warroom", "incidents"] as const,
  tasks: (incId: string) => ["warroom", "tasks", incId] as const,
  presence: ["warroom", "presence"] as const,
};

export const useWarRoomIncidentsQuery = () =>
  useQuery({ queryKey: WR_KEYS.incidents, queryFn: getWarRoomIncidents, staleTime: 10_000 });

export const useWarRoomTasksQuery = (incidentId: string) =>
  useQuery({
    queryKey: WR_KEYS.tasks(incidentId),
    queryFn: () => getWarRoomTasks(incidentId),
    enabled: !!incidentId,
  });

export const usePresenceUsersQuery = () =>
  useQuery({ queryKey: WR_KEYS.presence, queryFn: getPresenceUsers, staleTime: 10_000 });
