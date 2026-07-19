/**
 * useAdminData.ts — React Query hooks for Admin commands.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminDashboardStats, getAdminUsers, createAdminUser, updateAdminUser, deleteAdminUser,
  getAdminRoles, getAdminDepartments, getAIModels, getAuditLogs,
} from "@/services/adminService";

export const AK = {
  stats: ["admin", "stats"] as const,
  users: (params?: object) => ["admin", "users", params] as const,
  roles: ["admin", "roles"] as const,
  departments: ["admin", "departments"] as const,
  aiModels: ["admin", "ai-models"] as const,
  auditLogs: (params?: object) => ["admin", "audit-logs", params] as const,
};

export const useAdminDashboardStats = () =>
  useQuery({ queryKey: AK.stats, queryFn: getAdminDashboardStats, staleTime: 30_000 });

export const useAdminUsers = (params?: { search?: string; role?: string; status?: string }) =>
  useQuery({ queryKey: AK.users(params), queryFn: () => getAdminUsers(params) });

export const useCreateAdminUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdminUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
};

export const useUpdateAdminUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: object }) => updateAdminUser(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
};

export const useDeleteAdminUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
};

export const useAdminRoles = () =>
  useQuery({ queryKey: AK.roles, queryFn: getAdminRoles });

export const useAdminDepartments = () =>
  useQuery({ queryKey: AK.departments, queryFn: getAdminDepartments });

export const useAIModels = () =>
  useQuery({ queryKey: AK.aiModels, queryFn: getAIModels });

export const useAuditLogs = (params?: { search?: string; module?: string }) =>
  useQuery({ queryKey: AK.auditLogs(params), queryFn: () => getAuditLogs(params) });
