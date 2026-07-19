/**
 * ComplaintDetails.tsx — Citizen Portal
 * Full complaint detail view with timeline, AI analysis, and evidence.
 */
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft, Calendar, MapPin, User, Brain, FileText,
  Shield, AlertTriangle, CheckCircle, Download, ExternalLink,
  Clock, Hash, Banknote,
} from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { TimelineCard, type TimelineEvent } from "@/components/citizen/TimelineCard";
import { useComplaint } from "@/hooks/useCitizenData";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusColor: Record<string, string> = {
  "Pending": "text-slate-400 bg-slate-400/10 border-slate-400/20",
  "In Progress": "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  "Under Investigation": "text-accent-blue bg-accent-blue/10 border-accent-blue/20",
  "Resolved": "text-green-400 bg-green-400/10 border-green-400/20",
  "Closed": "text-slate-500 bg-slate-500/10 border-slate-500/20",
  "Rejected": "text-red-400 bg-red-400/10 border-red-400/20",
};

const InfoRow = ({ label, value, icon }: { label: string; value?: string | number | null; icon?: React.ReactNode }) => {
  if (!value && value !== 0) return null;
  return (
    <div className="flex items-start gap-3 py-3 border-b border-white/5 last:border-0">
      {icon && <div className="text-slate-500 mt-0.5 flex-shrink-0">{icon}</div>}
      <span className="text-slate-500 text-xs font-medium w-40 flex-shrink-0">{label}</span>
      <span className="text-white text-xs flex-1">{value}</span>
    </div>
  );
};

// Mock timeline — in production this comes from the complaint timeline API
const buildTimeline = (complaint: ReturnType<typeof useComplaint>["data"]): TimelineEvent[] => {
  if (!complaint) return [];
  const events: TimelineEvent[] = [
    {
      id: "1", type: "submitted", title: "Complaint Submitted",
      description: `Your complaint (${complaint.case_number}) has been successfully registered in the system.`,
      timestamp: complaint.created_at,
    },
    {
      id: "2", type: "ai_analyzed", title: "AI Analysis Completed",
      description: `Risk score: ${complaint.risk_score}/100. Category: ${complaint.ai_classification ?? complaint.complaint_type}. Confidence: ${complaint.ai_confidence ?? 85}%.`,
      actor: "Raksha Shield AI Engine",
      timestamp: new Date(new Date(complaint.created_at).getTime() + 5 * 60000).toISOString(),
    },
  ];
  if (complaint.assigned_officer) {
    events.push({
      id: "3", type: "assigned", title: "Assigned to Officer",
      description: `Your case has been assigned for investigation.`,
      actor: complaint.assigned_officer,
      timestamp: new Date(new Date(complaint.created_at).getTime() + 2 * 3600000).toISOString(),
    });
  }
  if (["Under Investigation", "Resolved", "Closed"].includes(complaint.status)) {
    events.push({
      id: "4", type: "investigation_started", title: "Investigation Started",
      description: "Officers have begun active investigation on your reported case.",
      timestamp: new Date(new Date(complaint.created_at).getTime() + 24 * 3600000).toISOString(),
    });
  }
  if (["Resolved", "Closed"].includes(complaint.status)) {
    events.push({
      id: "5", type: "resolved", title: "Case Resolved",
      description: "Your complaint has been resolved. Thank you for helping make India safer.",
      timestamp: complaint.updated_at,
    });
  }
  return events;
};

const Skeleton = () => (
  <div className="animate-pulse space-y-5 p-6">
    <div className="h-8 w-48 bg-white/5 rounded-xl" />
    <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-3">
      <div className="h-5 w-64 bg-white/5 rounded" />
      <div className="h-3 w-40 bg-white/5 rounded" />
      {[0,1,2,3].map(i => <div key={i} className="h-3 bg-white/5 rounded" />)}
    </div>
  </div>
);

const ComplaintDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: complaint, isLoading, isError, refetch } = useComplaint(id!);

  if (isLoading) return <DashboardLayout title="Loading…"><Skeleton /></DashboardLayout>;

  if (isError || !complaint) {
    return (
      <DashboardLayout title="Not Found">
        <div className="p-6 text-center">
          <p className="text-slate-400 text-sm mb-4">Complaint not found or access denied.</p>
          <button onClick={() => refetch()} className="text-accent-cyan text-xs hover:underline mr-4">Retry</button>
          <Link to="/citizen/complaints/history" className="text-accent-cyan text-xs hover:underline">← Go Back</Link>
        </div>
      </DashboardLayout>
    );
  }

  const timeline = buildTimeline(complaint);
  const riskColor =
    complaint.risk_score >= 80 ? "text-red-400" :
    complaint.risk_score >= 60 ? "text-orange-400" :
    complaint.risk_score >= 40 ? "text-yellow-400" : "text-green-400";

  return (
    <DashboardLayout
      title={`Case ${complaint.case_number}`}
      breadcrumbs={[
        { label: "Home" }, { label: "Complaints", path: "/citizen/complaints/history" },
        { label: complaint.case_number },
      ]}
    >
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
        >
          <ArrowLeft size={15} /> Back to Complaints
        </button>

        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-3xl p-7 border border-white/8"
        >
          <div className="flex flex-col md:flex-row md:items-start gap-5 justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <code className="text-accent-cyan font-mono text-sm font-bold bg-accent-cyan/10 px-3 py-1 rounded-full border border-accent-cyan/20">
                  {complaint.case_number}
                </code>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusColor[complaint.status] ?? "text-slate-400 bg-slate-400/10 border-slate-400/20"}`}>
                  {complaint.status}
                </span>
                <span className="text-xs text-slate-500 bg-white/5 px-3 py-1 rounded-full border border-white/8">
                  {complaint.complaint_type}
                </span>
              </div>
              <h1 className="font-heading font-bold text-white text-xl mb-2">{complaint.title}</h1>
              <p className="text-slate-400 text-sm leading-relaxed">{complaint.description}</p>
            </div>

            {/* AI Risk Score */}
            <div className="flex-shrink-0 glass-panel rounded-2xl p-5 border border-white/8 text-center min-w-[140px]">
              <Brain size={20} className="text-accent-purple mx-auto mb-2" />
              <p className={`font-heading font-bold text-3xl ${riskColor}`}>{complaint.risk_score}</p>
              <p className="text-slate-500 text-xs mt-0.5">AI Risk Score</p>
              {complaint.ai_confidence && (
                <p className="text-xs text-slate-600 mt-1">
                  {complaint.ai_confidence}% confidence
                </p>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span>Investigation Progress</span>
              <span className="text-white font-medium">{complaint.progress_percentage}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-blue"
                initial={{ width: 0 }}
                animate={{ width: `${complaint.progress_percentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>

        {/* Two-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-5">
            {/* Incident Info */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel rounded-2xl p-5 border border-white/5"
            >
              <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
                <FileText size={14} className="text-accent-cyan" /> Incident Information
              </h3>
              <InfoRow label="Incident Date" value={new Date(complaint.incident_date).toLocaleDateString("en-IN", { dateStyle: "long" })} icon={<Calendar size={13} />} />
              <InfoRow label="Location" value={`${complaint.city}, ${complaint.state}`} icon={<MapPin size={13} />} />
              <InfoRow label="Assigned Officer" value={complaint.assigned_officer} icon={<User size={13} />} />
              <InfoRow label="Evidence Files" value={`${complaint.evidence_count} file(s) uploaded`} icon={<FileText size={13} />} />
            </motion.div>

            {/* Suspect Details */}
            {(complaint.phone_number || complaint.upi_id || complaint.bank_account || complaint.transaction_amount) && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="glass-panel rounded-2xl p-5 border border-white/5"
              >
                <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
                  <AlertTriangle size={14} className="text-orange-400" /> Suspect Details
                </h3>
                <InfoRow label="Phone Number" value={complaint.phone_number} icon={<Hash size={13} />} />
                <InfoRow label="UPI ID" value={complaint.upi_id} icon={<Hash size={13} />} />
                <InfoRow label="Bank Account" value={complaint.bank_account} icon={<Hash size={13} />} />
                <InfoRow
                  label="Amount Lost"
                  value={complaint.transaction_amount ? `₹${complaint.transaction_amount.toLocaleString("en-IN")}` : null}
                  icon={<Banknote size={13} />}
                />
              </motion.div>
            )}

            {/* AI Classification */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel rounded-2xl p-5 border border-white/5"
            >
              <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
                <Brain size={14} className="text-accent-purple" /> AI Analysis Summary
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Risk Level", value: complaint.risk_score >= 80 ? "Critical" : complaint.risk_score >= 60 ? "High" : complaint.risk_score >= 40 ? "Medium" : "Low" },
                  { label: "Classification", value: complaint.ai_classification ?? complaint.complaint_type },
                  { label: "Confidence", value: `${complaint.ai_confidence ?? 85}%` },
                ].map((item) => (
                  <div key={item.label} className="bg-white/3 rounded-xl p-3 text-center border border-white/5">
                    <p className="text-white font-semibold text-sm">{item.value}</p>
                    <p className="text-slate-600 text-xs mt-0.5">{item.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right: Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock size={14} className="text-accent-cyan" />
              <h3 className="font-heading font-semibold text-white text-sm">Case Timeline</h3>
            </div>
            <div className="space-y-0">
              {timeline.map((event, i) => (
                <TimelineCard
                  key={event.id}
                  event={event}
                  index={i}
                  isLast={i === timeline.length - 1}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ComplaintDetails;
