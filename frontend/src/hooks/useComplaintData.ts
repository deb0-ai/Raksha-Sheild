/**
 * useComplaintData.ts — React Query hooks for Complaint Management System.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getComplaints, getComplaintById, createComplaint, updateComplaint, deleteComplaint,
  getComplaintTimeline, getComplaintComments, addComplaintComment,
  getComplaintEvidence, uploadEvidenceFile, assignCaseOfficer, updateCaseStatus,
  type ComplaintFilters, type ComplaintStatus,
} from "@/services/complaintService";

export const CK = {
  list: (f: ComplaintFilters) => ["complaints", "list", f] as const,
  detail: (id: string) => ["complaints", "detail", id] as const,
  timeline: (id: string) => ["complaints", "timeline", id] as const,
  comments: (id: string) => ["complaints", "comments", id] as const,
  evidence: (id: string) => ["complaints", "evidence", id] as const,
};

export const useComplaints = (filters: ComplaintFilters = {}) =>
  useQuery({
    queryKey: CK.list(filters),
    queryFn: () => getComplaints(filters),
    placeholderData: (prev) => prev,
  });

export const useComplaint = (id: string) =>
  useQuery({ queryKey: CK.detail(id), queryFn: () => getComplaintById(id), enabled: !!id });

export const useCreateComplaint = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createComplaint,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["complaints"] }),
  });
};

export const useUpdateComplaint = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: object }) => updateComplaint(id, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["complaints"] });
      qc.invalidateQueries({ queryKey: CK.detail(id) });
    },
  });
};

export const useDeleteComplaint = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteComplaint,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["complaints"] }),
  });
};

export const useComplaintTimeline = (id: string) =>
  useQuery({ queryKey: CK.timeline(id), queryFn: () => getComplaintTimeline(id), enabled: !!id });

export const useComplaintComments = (id: string) =>
  useQuery({ queryKey: CK.comments(id), queryFn: () => getComplaintComments(id), enabled: !!id });

export const useAddComment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) => addComplaintComment(id, comment),
    onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: CK.comments(id) }),
  });
};

export const useComplaintEvidence = (id: string) =>
  useQuery({ queryKey: CK.evidence(id), queryFn: () => getComplaintEvidence(id), enabled: !!id });

export const useUploadEvidence = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => uploadEvidenceFile(id, file),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: CK.evidence(id) });
      qc.invalidateQueries({ queryKey: CK.detail(id) });
    },
  });
};

export const useAssignOfficer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, officerId }: { id: string; officerId: string }) => assignCaseOfficer(id, officerId),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["complaints"] });
      qc.invalidateQueries({ queryKey: CK.detail(id) });
    },
  });
};

export const useUpdateStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ComplaintStatus }) => updateCaseStatus(id, status),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["complaints"] });
      qc.invalidateQueries({ queryKey: CK.detail(id) });
    },
  });
};
