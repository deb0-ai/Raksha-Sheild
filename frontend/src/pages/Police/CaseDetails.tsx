/**
 * CaseDetails.tsx — Police Command Center
 * Full case deep-dive: AI analysis, evidence, notes, workflow, suspect graph.
 */
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Brain, FileText, User, AlertTriangle,
  Calendar, MapPin, Banknote, Hash, Eye,
  PlusCircle, Send, CheckCircle, Loader2,
  Clock, Shield, Download, Zap, Network,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { WorkflowTimeline } from "@/components/police/WorkflowTimeline";
import { RiskGauge } from "@/components/police/RiskGauge";
import { usePoliceCase, useCaseNotes, useAddNote, useTriggerAI, useAIResult, useUpdateCaseStatus } from "@/hooks/usePoliceData";
import type { WorkflowStage } from "@/components/police/WorkflowTimeline";
import type { CaseStatus } from "@/services/policeService";

// ─── Map case status to workflow stage ───────────────────────────────────────
const statusToStage = (status: CaseStatus): WorkflowStage => ({
  "Pending": "complaint_filed",
  "AI Reviewing": "ai_analyzed",
  "Under Investigation": "investigation_started",
  "Evidence Collection": "evidence_collected",
  "Completed": "resolved",
  "Rejected": "complaint_filed",
}[status] ?? "complaint_filed");

// ─── Notes tab ────────────────────────────────────────────────────────────────
const NOTE_TYPES = [
  { value: "observation", label: "Observation" },
  { value: "evidence", label: "Evidence" },
  { value: "suspect", label: "Suspect" },
  { value: "action", label: "Action Taken" },
];

const InvestigationNotes = ({ caseId }: { caseId: string }) => {
  const { data: notes, isLoading } = useCaseNotes(caseId);
  const { mutateAsync: addNote, isPending } = useAddNote();
  const [text, setText] = useState("");
  const [noteType, setNoteType] = useState("observation");

  const handleAdd = async () => {
    if (!text.trim()) return;
    await addNote({ caseId, note: text.trim(), noteType });
    setText("");
  };

  const noteTypeColors: Record<string, string> = {
    observation: "text-accent-blue",
    evidence: "text-green-400",
    suspect: "text-red-400",
    action: "text-accent-cyan",
    ai_insight: "text-accent-purple",
  };

  return (
    <div className="space-y-4">
      {/* Add note */}
      <div className="glass-panel rounded-2xl border border-white/5 p-4 space-y-3">
        <div className="flex gap-2 flex-wrap">
          {NOTE_TYPES.map(t => (
            <button key={t.value} onClick={() => setNoteType(t.value)}
              className={`text-xs px-3 py-1 rounded-full border transition-all ${noteType === t.value ? "border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan" : "border-white/8 text-slate-500 hover:text-slate-300"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Add investigation note, evidence details, or suspect info..."
            rows={3}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30 resize-none"
          />
          <button
            onClick={handleAdd}
            disabled={!text.trim() || isPending}
            className="px-4 py-2 bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan rounded-xl hover:bg-accent-cyan/15 transition-all disabled:opacity-50 flex items-center gap-1.5 text-sm"
          >
            {isPending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Add
          </button>
        </div>
      </div>

      {/* Notes list */}
      {isLoading ? (
        <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-16 bg-white/3 rounded-xl animate-pulse" />)}</div>
      ) : notes && notes.length > 0 ? (
        <div className="space-y-2">
          {notes.map((note, i) => (
            <motion.div key={note.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-panel rounded-xl border border-white/5 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider ${noteTypeColors[note.note_type] ?? "text-slate-500"}`}>
                    {note.note_type.replace("_", " ")}
                  </span>
                  <span className="text-slate-600 text-xs">· {note.officer_name}</span>
                </div>
                <span className="text-slate-700 text-xs">{new Date(note.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</span>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{note.note}</p>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-500 text-sm">No notes yet. Add your first investigation note above.</div>
      )}
    </div>
  );
};

// ─── AI Analysis tab ──────────────────────────────────────────────────────────
const AIAnalysisTab = ({ caseId }: { caseId: string }) => {
  const { data: result, isLoading } = useAIResult(caseId);
  const { mutate: trigger, isPending: triggering } = useTriggerAI();

  if (isLoading || triggering) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <Brain size={40} className="text-accent-purple animate-pulse" />
        <p className="text-slate-400">AI is analyzing the case…</p>
        <div className="flex gap-1.5">{[0,1,2].map(i => <motion.div key={i} className="w-1.5 h-1.5 bg-accent-purple rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />)}</div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center py-16">
        <Brain size={36} className="text-accent-purple/40 mx-auto mb-4" />
        <p className="text-slate-400 mb-4">AI analysis not yet run for this case.</p>
        <button onClick={() => trigger(caseId)}
          className="flex items-center gap-2 bg-accent-purple/10 border border-accent-purple/20 text-accent-purple px-5 py-2.5 rounded-xl text-sm mx-auto hover:bg-accent-purple/15 transition-all">
          <Zap size={14} /> Run AI Investigation
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="glass-panel rounded-2xl p-5 border border-accent-purple/15 bg-accent-purple/3">
        <div className="flex items-start gap-4">
          <Brain size={20} className="text-accent-purple flex-shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-white font-semibold">{result.fraud_type}</span>
              <span className="text-xs text-accent-purple bg-accent-purple/10 border border-accent-purple/20 px-2 py-0.5 rounded-full">{result.confidence}% confidence</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">{result.summary}</p>
          </div>
        </div>
      </div>

      {/* Key Entities */}
      {result.key_entities && result.key_entities.length > 0 && (
        <div>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Key Entities Identified</p>
          <div className="flex flex-wrap gap-2">
            {result.key_entities.map((e, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/4 border border-white/8">
                <span className={`text-[10px] font-bold uppercase ${e.risk > 70 ? "text-red-400" : e.risk > 40 ? "text-yellow-400" : "text-green-400"}`}>{e.type}</span>
                <span className="text-white text-xs font-mono">{e.value}</span>
                <div className={`w-1.5 h-1.5 rounded-full ${e.risk > 70 ? "bg-red-400" : e.risk > 40 ? "bg-yellow-400" : "bg-green-400"}`} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Actions */}
      {result.suggested_actions && result.suggested_actions.length > 0 && (
        <div>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Recommended Actions</p>
          <div className="space-y-2">
            {result.suggested_actions.map((action, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-400/5 border border-green-400/15">
                <CheckCircle size={13} className="text-green-400 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{action}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Cases */}
      {result.related_cases && result.related_cases.length > 0 && (
        <div>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Related Cases</p>
          <div className="space-y-2">
            {result.related_cases.map((rc, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/3 border border-white/5">
                <div>
                  <code className="text-accent-cyan text-xs font-mono">{rc.case_number}</code>
                  <p className="text-slate-500 text-xs mt-0.5">{rc.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm font-semibold">{rc.similarity}%</p>
                  <p className="text-slate-600 text-xs">similarity</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const CaseDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"overview" | "ai" | "notes" | "evidence">("overview");
  const { data: c, isLoading } = usePoliceCase(id!);
  const { mutate: updateStatus } = useUpdateCaseStatus();

  const TABS = [
    { key: "overview" as const, label: "Overview", icon: <Eye size={13} /> },
    { key: "ai" as const, label: "AI Analysis", icon: <Brain size={13} /> },
    { key: "notes" as const, label: "Investigation Notes", icon: <FileText size={13} /> },
    { key: "evidence" as const, label: "Evidence", icon: <Shield size={13} /> },
  ];

  if (isLoading) {
    return (
      <DashboardLayout title="Loading…">
        <div className="p-5 space-y-4">
          {[0,1,2].map(i => <div key={i} className="h-24 glass-panel rounded-2xl animate-pulse border border-white/5" />)}
        </div>
      </DashboardLayout>
    );
  }

  if (!c) return (
    <DashboardLayout title="Not Found">
      <div className="p-8 text-center">
        <p className="text-slate-400">Case not found.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-accent-cyan text-sm hover:underline">← Back</button>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout
      title={`Case ${c.case_number}`}
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases", path: "/dashboard/police/cases" }, { label: c.case_number }]}
    >
      <div className="p-5 max-w-screen-xl mx-auto space-y-5">
        {/* Back + Actions */}
        <div className="flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
            <ArrowLeft size={15} /> Back to Cases
          </button>
          <div className="flex items-center gap-2">
            <select
              value={c.status}
              onChange={e => updateStatus({ caseId: c.id, status: e.target.value as CaseStatus })}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-accent-cyan/30"
            >
              {["Pending","Under Investigation","AI Reviewing","Evidence Collection","Completed","Rejected"].map(s => (
                <option key={s} value={s} className="bg-[#081120]">{s}</option>
              ))}
            </select>
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm transition-all">
              <Download size={14} /> Report
            </button>
          </div>
        </div>

        {/* Hero */}
        <div className="glass-panel rounded-3xl p-6 border border-white/8">
          <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap mb-3">
                <code className="text-accent-cyan font-mono text-sm font-bold bg-accent-cyan/10 px-3 py-1 rounded-full border border-accent-cyan/20">{c.case_number}</code>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  c.priority === "Critical" ? "text-red-400 bg-red-400/10 border-red-400/20" :
                  c.priority === "High" ? "text-orange-400 bg-orange-400/10 border-orange-400/20" :
                  c.priority === "Medium" ? "text-yellow-400 bg-yellow-400/10 border-yellow-400/20" :
                  "text-slate-400 bg-slate-400/10 border-slate-400/20"
                }`}>{c.priority} Priority</span>
                <span className="text-xs text-slate-400 bg-white/5 px-3 py-1 rounded-full border border-white/8">{c.status}</span>
                <span className="text-xs text-slate-500 bg-white/4 px-3 py-1 rounded-full border border-white/8">{c.complaint_type}</span>
              </div>
              <h1 className="font-heading font-bold text-white text-xl mb-2">{c.title}</h1>
              <p className="text-slate-400 text-sm leading-relaxed">{c.description}</p>
            </div>
            <div className="flex-shrink-0">
              <RiskGauge value={c.risk_score} label="Case Risk Score" size={160} />
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap gap-4 mt-5 pt-5 border-t border-white/5 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Calendar size={11} /> {new Date(c.incident_date).toLocaleDateString("en-IN", { dateStyle: "long" })}</span>
            <span className="flex items-center gap-1.5"><MapPin size={11} /> {c.city}, {c.state}</span>
            {c.assigned_officer_name && <span className="flex items-center gap-1.5"><User size={11} /> {c.assigned_officer_name}</span>}
            {c.transaction_amount && <span className="flex items-center gap-1.5"><Banknote size={11} /> ₹{c.transaction_amount.toLocaleString("en-IN")}</span>}
            {c.upi_id && <span className="flex items-center gap-1.5"><Hash size={11} /> {c.upi_id}</span>}
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-500">Investigation Progress</span>
              <span className="text-white">{c.progress_percentage}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-accent-cyan to-accent-blue rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${c.progress_percentage}%` }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        </div>

        {/* Tab content grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Main content (3/4) */}
          <div className="xl:col-span-3 space-y-4">
            {/* Tab bar */}
            <div className="flex gap-1 p-1 bg-white/3 border border-white/5 rounded-2xl w-fit">
              {TABS.map(t => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t.key ? "bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan" : "text-slate-500 hover:text-slate-300"}`}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {tab === "overview" && (
                  <div className="space-y-4">
                    {(c.phone_number || c.upi_id || c.bank_account) && (
                      <div className="glass-panel rounded-2xl p-5 border border-orange-400/15 bg-orange-400/3">
                        <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
                          <AlertTriangle size={14} className="text-orange-400" /> Suspect Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          {[
                            { label: "Phone", value: c.phone_number },
                            { label: "Email", value: (c as unknown as Record<string, string>).email },
                            { label: "UPI ID", value: c.upi_id },
                            { label: "Bank Account", value: c.bank_account },
                          ].filter(item => item.value).map(item => (
                            <div key={item.label}>
                              <p className="text-slate-500 text-xs mb-0.5">{item.label}</p>
                              <p className="text-white font-mono text-sm">{item.value}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {c.ai_classification && (
                      <div className="glass-panel rounded-2xl p-5 border border-accent-purple/15">
                        <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
                          <Brain size={14} className="text-accent-purple" /> AI Classification
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="text-center p-3 bg-white/3 rounded-xl border border-white/5">
                            <p className="text-white font-bold">{c.ai_classification}</p>
                            <p className="text-slate-600 text-xs">Type</p>
                          </div>
                          <div className="text-center p-3 bg-white/3 rounded-xl border border-white/5">
                            <p className="text-white font-bold">{c.ai_confidence}%</p>
                            <p className="text-slate-600 text-xs">Confidence</p>
                          </div>
                          <div className="text-center p-3 bg-white/3 rounded-xl border border-white/5">
                            <p className={`font-bold ${c.risk_score >= 80 ? "text-red-400" : c.risk_score >= 60 ? "text-orange-400" : "text-yellow-400"}`}>{c.risk_score}</p>
                            <p className="text-slate-600 text-xs">Risk Score</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {tab === "ai" && <AIAnalysisTab caseId={id!} />}
                {tab === "notes" && <InvestigationNotes caseId={id!} />}
                {tab === "evidence" && (
                  <div className="text-center py-16 text-slate-500">
                    <Shield size={36} className="mx-auto mb-4 opacity-40" />
                    <p>Evidence files will appear here once uploaded.</p>
                    <p className="text-xs mt-1">{c.evidence_count} file(s) attached</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sidebar (1/4) */}
          <div className="space-y-4">
            <div className="glass-panel rounded-2xl border border-white/5 p-5">
              <h3 className="font-heading font-semibold text-white text-xs mb-4 flex items-center gap-2">
                <Clock size={13} className="text-accent-cyan" /> Case Workflow
              </h3>
              <WorkflowTimeline currentStage={statusToStage(c.status)} />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CaseDetails;
