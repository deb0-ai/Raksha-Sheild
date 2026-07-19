/**
 * usePoliceData.ts — React Query hooks for all police data.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPoliceDashboardStats, getSystemHealth, getPoliceCases, getPoliceCaseById,
  assignOfficer, updateCaseStatus, addInvestigationNote, getCaseNotes,
  getCaseEvidence, getLiveAlerts, markAlertRead, markAllAlertsRead,
  getAIInvestigation, triggerAIInvestigation, getAIQueue,
  getFraudGraph, getHeatmapData, getAllOfficers, getOfficerPerformance,
  getReports, generateReport, getPredictions, getCounterfeitCases,
  type CaseFilters, type CaseStatus, type Report,
} from "@/services/policeService";

export const PK = {
  dashboard: ["police", "dashboard"] as const,
  health: ["police", "health"] as const,
  cases: (f: CaseFilters) => ["police", "cases", f] as const,
  case: (id: string) => ["police", "case", id] as const,
  notes: (id: string) => ["police", "notes", id] as const,
  evidence: (id: string) => ["police", "evidence", id] as const,
  alerts: ["police", "alerts"] as const,
  aiQueue: ["police", "ai-queue"] as const,
  aiResult: (id: string) => ["police", "ai", id] as const,
  fraudGraph: (p?: object) => ["police", "fraud-graph", p] as const,
  heatmap: (p?: object) => ["police", "heatmap", p] as const,
  officers: ["police", "officers"] as const,
  officerPerf: (id: string) => ["police", "officer-perf", id] as const,
  reports: ["police", "reports"] as const,
  predictions: ["police", "predictions"] as const,
  counterfeit: (p?: object) => ["police", "counterfeit", p] as const,
} as const;

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const usePoliceDashboard = () =>
  useQuery({ queryKey: PK.dashboard, queryFn: getPoliceDashboardStats, staleTime: 30_000, refetchInterval: 60_000 });

export const useSystemHealth = () =>
  useQuery({ queryKey: PK.health, queryFn: getSystemHealth, refetchInterval: 30_000 });

// ─── Cases ────────────────────────────────────────────────────────────────────

export const usePoliceCases = (filters: CaseFilters = {}) =>
  useQuery({
    queryKey: PK.cases(filters),
    queryFn: () => getPoliceCases(filters),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });

export const usePoliceCase = (id: string) =>
  useQuery({ queryKey: PK.case(id), queryFn: () => getPoliceCaseById(id), enabled: !!id });

export const useAssignOfficer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ caseId, officerId }: { caseId: string; officerId: string }) =>
      assignOfficer(caseId, officerId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["police", "cases"] }),
  });
};

export const useUpdateCaseStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ caseId, status }: { caseId: string; status: CaseStatus }) =>
      updateCaseStatus(caseId, status),
    onSuccess: (_, { caseId }) => {
      qc.invalidateQueries({ queryKey: ["police", "cases"] });
      qc.invalidateQueries({ queryKey: PK.case(caseId) });
    },
  });
};

export const useAddNote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ caseId, note, noteType }: { caseId: string; note: string; noteType: string }) =>
      addInvestigationNote(caseId, note, noteType),
    onSuccess: (_, { caseId }) => qc.invalidateQueries({ queryKey: PK.notes(caseId) }),
  });
};

export const useCaseNotes = (caseId: string) =>
  useQuery({ queryKey: PK.notes(caseId), queryFn: () => getCaseNotes(caseId), enabled: !!caseId });

export const useCaseEvidence = (caseId: string) =>
  useQuery({ queryKey: PK.evidence(caseId), queryFn: () => getCaseEvidence(caseId), enabled: !!caseId });

// ─── Alerts ───────────────────────────────────────────────────────────────────

export const useLiveAlerts = (limit = 20) =>
  useQuery({
    queryKey: PK.alerts,
    queryFn: () => getLiveAlerts(limit),
    refetchInterval: 15_000,
    staleTime: 10_000,
  });

export const useMarkAlertRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAlertRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: PK.alerts }),
  });
};

export const useMarkAllAlertsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAllAlertsRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: PK.alerts }),
  });
};

// ─── AI Investigation ─────────────────────────────────────────────────────────

export const useAIResult = (caseId: string) =>
  useQuery({ queryKey: PK.aiResult(caseId), queryFn: () => getAIInvestigation(caseId), enabled: !!caseId });

export const useTriggerAI = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (caseId: string) => triggerAIInvestigation(caseId),
    onSuccess: (_, caseId) => qc.invalidateQueries({ queryKey: PK.aiResult(caseId) }),
  });
};

export const useAIQueue = () =>
  useQuery({ queryKey: PK.aiQueue, queryFn: getAIQueue, refetchInterval: 30_000 });

// ─── Fraud Graph ──────────────────────────────────────────────────────────────

export const useFraudGraph = (params?: { case_id?: string; depth?: number }) =>
  useQuery({
    queryKey: PK.fraudGraph(params),
    queryFn: () => getFraudGraph(params),
    staleTime: 5 * 60_000,
  });

// ─── Heatmap ─────────────────────────────────────────────────────────────────

export const useHeatmapData = (params?: { date_from?: string; date_to?: string; state?: string; complaint_type?: string }) =>
  useQuery({
    queryKey: PK.heatmap(params),
    queryFn: () => getHeatmapData(params),
    staleTime: 2 * 60_000,
  });

// ─── Officers ─────────────────────────────────────────────────────────────────

export const useAllOfficers = () =>
  useQuery({ queryKey: PK.officers, queryFn: getAllOfficers, staleTime: 5 * 60_000 });

export const useOfficerPerformance = (id: string) =>
  useQuery({ queryKey: PK.officerPerf(id), queryFn: () => getOfficerPerformance(id), enabled: !!id });

// ─── Reports ─────────────────────────────────────────────────────────────────

export const useReports = () =>
  useQuery({ queryKey: PK.reports, queryFn: getReports, staleTime: 60_000 });

export const useGenerateReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { case_id?: string; report_type: Report["report_type"]; detail_level: Report["detail_level"] }) =>
      generateReport(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PK.reports }),
  });
};

// ─── Predictions ─────────────────────────────────────────────────────────────

export const usePredictions = () =>
  useQuery({ queryKey: PK.predictions, queryFn: getPredictions, staleTime: 10 * 60_000 });

// ─── Counterfeit ─────────────────────────────────────────────────────────────

export const useCounterfeitCases = (params?: { page?: number; is_genuine?: boolean }) =>
  useQuery({
    queryKey: PK.counterfeit(params),
    queryFn: () => getCounterfeitCases(params),
    staleTime: 60_000,
  });
