/**
 * useCitizenData.ts
 * React Query hooks for all citizen data fetching.
 * Centralizes cache keys, stale times, and error handling.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDashboardStats, getMyComplaints, getComplaintById,
  createComplaint, uploadComplaintEvidence, getMyNotifications,
  markNotificationRead, markAllNotificationsRead, checkScamText,
  getRecentScamChecks, scanCounterfeit, getRecentScans,
  getSafetyTips, getScamAlerts, getMyProfile, updateProfile, changePassword,
  type ComplaintCreateRequest, type ComplaintStatus, type ScamCheckRequest,
} from "@/services/citizenService";

// ─── Cache Keys ───────────────────────────────────────────────────────────────
export const CITIZEN_KEYS = {
  dashboard: ["citizen", "dashboard"] as const,
  complaints: (page: number, status?: ComplaintStatus) =>
    ["citizen", "complaints", page, status] as const,
  complaint: (id: string) => ["citizen", "complaint", id] as const,
  notifications: ["citizen", "notifications"] as const,
  recentScamChecks: ["citizen", "scam-checks"] as const,
  recentScans: ["citizen", "counterfeit-scans"] as const,
  safetyTips: ["citizen", "safety-tips"] as const,
  scamAlerts: ["citizen", "scam-alerts"] as const,
  profile: ["citizen", "profile"] as const,
} as const;

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const useDashboardStats = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.dashboard,
    queryFn: getDashboardStats,
    staleTime: 30_000,
    retry: 2,
  });

// ─── Complaints ───────────────────────────────────────────────────────────────

export const useMyComplaints = (page = 1, status?: ComplaintStatus) =>
  useQuery({
    queryKey: CITIZEN_KEYS.complaints(page, status),
    queryFn: () => getMyComplaints(page, 10, status),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });

export const useComplaint = (id: string) =>
  useQuery({
    queryKey: CITIZEN_KEYS.complaint(id),
    queryFn: () => getComplaintById(id),
    enabled: !!id,
  });

export const useCreateComplaint = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ComplaintCreateRequest) => createComplaint(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["citizen", "complaints"] });
      qc.invalidateQueries({ queryKey: CITIZEN_KEYS.dashboard });
    },
  });
};

export const useUploadEvidence = () =>
  useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      uploadComplaintEvidence(id, file),
  });

// ─── Notifications ────────────────────────────────────────────────────────────

export const useMyNotifications = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.notifications,
    queryFn: getMyNotifications,
    refetchInterval: 60_000, // Poll every 60s
    staleTime: 30_000,
  });

export const useMarkRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: CITIZEN_KEYS.notifications }),
  });
};

export const useMarkAllRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: CITIZEN_KEYS.notifications }),
  });
};

// ─── Scam Checker ─────────────────────────────────────────────────────────────

export const useCheckScam = () =>
  useMutation({
    mutationFn: (payload: ScamCheckRequest) => checkScamText(payload),
  });

export const useRecentScamChecks = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.recentScamChecks,
    queryFn: getRecentScamChecks,
    staleTime: 60_000,
  });

// ─── Counterfeit ──────────────────────────────────────────────────────────────

export const useScanCounterfeit = () =>
  useMutation({
    mutationFn: ({ file, denomination }: { file: File; denomination: number }) =>
      scanCounterfeit(file, denomination),
  });

export const useRecentScans = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.recentScans,
    queryFn: getRecentScans,
    staleTime: 60_000,
  });

// ─── Safety Tips & Alerts ─────────────────────────────────────────────────────

export const useSafetyTips = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.safetyTips,
    queryFn: getSafetyTips,
    staleTime: 5 * 60_000, // 5 minutes
  });

export const useScamAlerts = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.scamAlerts,
    queryFn: getScamAlerts,
    staleTime: 2 * 60_000,
  });

// ─── Profile ──────────────────────────────────────────────────────────────────

export const useMyProfile = () =>
  useQuery({
    queryKey: CITIZEN_KEYS.profile,
    queryFn: getMyProfile,
    staleTime: 5 * 60_000,
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: CITIZEN_KEYS.profile }),
  });
};

export const useChangePassword = () =>
  useMutation({ mutationFn: changePassword });
