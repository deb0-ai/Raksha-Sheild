/**
 * WorkflowTimeline.tsx
 * Vertical investigation workflow progress tracker for CaseDetails.
 */
import { motion } from "framer-motion";
import { CheckCircle, Clock, AlertCircle, FileText, Brain, User, Gavel } from "lucide-react";

export type WorkflowStage =
  | "complaint_filed"
  | "ai_analyzed"
  | "assigned"
  | "investigation_started"
  | "evidence_collected"
  | "fir_filed"
  | "court_submission"
  | "resolved";

const WORKFLOW: { key: WorkflowStage; label: string; desc: string; icon: React.ReactNode }[] = [
  { key: "complaint_filed", label: "Complaint Filed", desc: "Complaint registered in system", icon: <FileText size={13} /> },
  { key: "ai_analyzed", label: "AI Analysis", desc: "Gemini AI risk assessment complete", icon: <Brain size={13} /> },
  { key: "assigned", label: "Officer Assigned", desc: "Investigating officer assigned", icon: <User size={13} /> },
  { key: "investigation_started", label: "Investigation Started", desc: "Active inquiry in progress", icon: <AlertCircle size={13} /> },
  { key: "evidence_collected", label: "Evidence Collected", desc: "Digital evidence secured", icon: <FileText size={13} /> },
  { key: "fir_filed", label: "FIR Filed", desc: "First Information Report lodged", icon: <Gavel size={13} /> },
  { key: "resolved", label: "Case Resolved", desc: "Investigation concluded", icon: <CheckCircle size={13} /> },
];

const STAGE_ORDER = WORKFLOW.map(s => s.key);

interface WorkflowTimelineProps {
  currentStage: WorkflowStage;
}

export const WorkflowTimeline = ({ currentStage }: WorkflowTimelineProps) => {
  const currentIdx = STAGE_ORDER.indexOf(currentStage);

  return (
    <div className="relative pl-2">
      {/* Vertical connector */}
      <div className="absolute left-5 top-4 bottom-4 w-px bg-white/5" />

      <div className="space-y-6">
        {WORKFLOW.map((stage, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          const pending = i > currentIdx;

          return (
            <motion.div
              key={stage.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-start gap-4 relative"
            >
              {/* Node */}
              <div className={`relative z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                done ? "bg-green-400/20 border-green-400/50 text-green-400" :
                active ? "bg-accent-cyan/20 border-accent-cyan text-accent-cyan shadow-[0_0_12px_rgba(0,240,255,0.3)]" :
                "bg-white/3 border-white/10 text-slate-600"
              }`}>
                {done ? <CheckCircle size={14} /> : active ? <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>{stage.icon}</motion.div> : <Clock size={13} />}
              </div>

              {/* Content */}
              <div className={`flex-1 pb-2 ${pending ? "opacity-40" : ""}`}>
                <p className={`font-semibold text-sm ${done ? "text-white" : active ? "text-accent-cyan" : "text-slate-500"}`}>
                  {stage.label}
                </p>
                <p className="text-slate-500 text-xs mt-0.5">{stage.desc}</p>
                {active && (
                  <div className="flex items-center gap-1 mt-1">
                    <div className="w-1.5 h-1.5 bg-accent-cyan rounded-full animate-ping" />
                    <span className="text-accent-cyan text-[10px]">In progress</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowTimeline;
