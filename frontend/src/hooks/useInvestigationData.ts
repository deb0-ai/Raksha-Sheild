/**
 * useInvestigationData.ts — React Query hooks for AI Forensic Investigation Workspace.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getForensicMetadata, getRelatedCases, getAIReasoning, triggerForensicExtraction,
} from "@/services/investigationService";

export const INV_KEYS = {
  forensics: (caseId: string, fileId: string) => ["inv", "forensics", caseId, fileId] as const,
  related: (caseId: string) => ["inv", "related", caseId] as const,
  reasoning: (caseId: string) => ["inv", "reasoning", caseId] as const,
};

export const useForensicMetadata = (caseId: string, fileId: string) =>
  useQuery({
    queryKey: INV_KEYS.forensics(caseId, fileId),
    queryFn: () => getForensicMetadata(caseId, fileId),
    enabled: !!caseId && !!fileId,
  });

export const useRelatedCasesList = (caseId: string) =>
  useQuery({
    queryKey: INV_KEYS.related(caseId),
    queryFn: () => getRelatedCases(caseId),
    enabled: !!caseId,
  });

export const useAIReasoning = (caseId: string) =>
  useQuery({
    queryKey: INV_KEYS.reasoning(caseId),
    queryFn: () => getAIReasoning(caseId),
    enabled: !!caseId,
  });

export const useTriggerForensics = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ caseId, fileId }: { caseId: string; fileId: string }) => triggerForensicExtraction(caseId, fileId),
    onSuccess: (_, { caseId, fileId }) => qc.invalidateQueries({ queryKey: INV_KEYS.forensics(caseId, fileId) }),
  });
};
