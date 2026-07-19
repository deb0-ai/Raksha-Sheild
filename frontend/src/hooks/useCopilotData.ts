/**
 * useCopilotData.ts — React Query hooks for AI Copilot.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  sendCopilotMessage, getCopilotSessions, getCopilotMessages, getKnowledgeBase,
} from "@/services/copilotService";

export const CO_KEYS = {
  sessions: ["copilot", "sessions"] as const,
  messages: (sessId: string) => ["copilot", "messages", sessId] as const,
  kb: (search?: string) => ["copilot", "kb", search] as const,
};

export const useCopilotSessions = () =>
  useQuery({ queryKey: CO_KEYS.sessions, queryFn: getCopilotSessions, staleTime: 30_000 });

export const useCopilotMessagesQuery = (sessionId: string) =>
  useQuery({
    queryKey: CO_KEYS.messages(sessionId),
    queryFn: () => getCopilotMessages(sessionId),
    enabled: !!sessionId,
  });

export const useSendCopilotMessage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, message }: { sessionId: string; message: string }) => sendCopilotMessage(sessionId, message),
    onSuccess: (_, { sessionId }) => qc.invalidateQueries({ queryKey: CO_KEYS.messages(sessionId) }),
  });
};

export const useKnowledgeBaseQuery = (search?: string) =>
  useQuery({ queryKey: CO_KEYS.kb(search), queryFn: () => getKnowledgeBase({ search }) });
