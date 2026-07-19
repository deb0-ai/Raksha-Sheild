/**
 * useEvidenceVaultData.ts — React Query hooks for Evidence Vault Center.
 */
import { useQuery } from "@tanstack/react-query";
import {
  getEvidenceVaultList, getCustodyTimeline, getAuditLogsList,
} from "@/services/evidenceVaultService";

export const EV_KEYS = {
  list: (caseId: string) => ["evidence", "list", caseId] as const,
  custody: (caseId: string, fileId: string) => ["evidence", "custody", caseId, fileId] as const,
  audit: (search?: string) => ["evidence", "audit", search] as const,
};

export const useEvidenceVaultQuery = (caseId: string) =>
  useQuery({
    queryKey: EV_KEYS.list(caseId),
    queryFn: () => getEvidenceVaultList(caseId),
    enabled: !!caseId,
  });

export const useCustodyTimelineQuery = (caseId: string, fileId: string) =>
  useQuery({
    queryKey: EV_KEYS.custody(caseId, fileId),
    queryFn: () => getCustodyTimeline(caseId, fileId),
    enabled: !!caseId && !!fileId,
  });

export const useAuditLogsQuery = (search?: string) =>
  useQuery({ queryKey: EV_KEYS.audit(search), queryFn: () => getAuditLogsList({ search }) });
