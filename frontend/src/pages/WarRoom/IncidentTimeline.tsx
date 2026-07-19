/**
 * IncidentTimeline.tsx — War Room Chronological Case Timeline
 * A vertical event timeline for tracking the lifecycle of an active incident.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import {
  GitBranch, FileText, Brain, Shield, AlertTriangle, CheckCircle,
  User, Database, Clock, ChevronRight,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type TimelineEvent = {
  id: string;
  time: string;
  type: "complaint" | "ai" | "officer" | "escalation" | "evidence" | "resolved";
  actor: string;
  title: string;
  detail: string;
};

const TYPE_CONFIG = {
  complaint: { icon: <FileText size={14} />, color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20", dot: "bg-blue-400" },
  ai: { icon: <Brain size={14} />, color: "text-purple-400", bg: "bg-purple-400/10 border-purple-400/20", dot: "bg-purple-400" },
  officer: { icon: <User size={14} />, color: "text-cyan-400", bg: "bg-cyan-400/10 border-cyan-400/20", dot: "bg-cyan-400" },
  escalation: { icon: <AlertTriangle size={14} />, color: "text-red-400", bg: "bg-red-400/10 border-red-400/20", dot: "bg-red-400 animate-pulse" },
  evidence: { icon: <Database size={14} />, color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20", dot: "bg-orange-400" },
  resolved: { icon: <CheckCircle size={14} />, color: "text-green-400", bg: "bg-green-400/10 border-green-400/20", dot: "bg-green-400" },
};

const TIMELINE: TimelineEvent[] = [
  {
    id: "1", time: new Date(Date.now() - 7200000).toISOString(), type: "complaint",
    actor: "Citizen Portal", title: "Complaint Registered",
    detail: "Victim filed complaint about Digital Arrest scam. ₹4.5L lost via RTGS to fraudulent customs account.",
  },
  {
    id: "2", time: new Date(Date.now() - 6900000).toISOString(), type: "ai",
    actor: "Gemini AI Engine", title: "AI Analysis Initiated",
    detail: "Scam Detection Agent classified as Digital Arrest Scam with 91% confidence. Risk score: 94/100 (Critical).",
  },
  {
    id: "3", time: new Date(Date.now() - 6600000).toISOString(), type: "officer",
    actor: "Inspector Sharma", title: "Case Assigned",
    detail: "Case RS-2024-001234 assigned to Cyber Crime Unit — Mumbai. Investigation opened.",
  },
  {
    id: "4", time: new Date(Date.now() - 5400000).toISOString(), type: "evidence",
    actor: "Inspector Mehta", title: "Evidence Uploaded",
    detail: "Victim WhatsApp screenshot and bank transaction proof uploaded to evidence vault.",
  },
  {
    id: "5", time: new Date(Date.now() - 3600000).toISOString(), type: "ai",
    actor: "Fraud Graph Agent", title: "Network Graph Expanded",
    detail: "Fraud graph revealed 14 UPI accounts linked to suspect. Ring Alpha identified.",
  },
  {
    id: "6", time: new Date(Date.now() - 2400000).toISOString(), type: "escalation",
    actor: "System Alert", title: "Threat Escalation",
    detail: "Cross-case analysis indicates linkage with RS-2024-001198 and RS-2024-001156. Escalated to ACP level.",
  },
  {
    id: "7", time: new Date(Date.now() - 900000).toISOString(), type: "officer",
    actor: "ACP Reddy", title: "Freeze Order Issued",
    detail: "Coordinated with NPCI and SBI Cyber Cell. 6 UPI IDs and 3 bank accounts frozen.",
  },
];

const IncidentTimeline = () => {
  const [caseRef] = useState("RS-2024-001234");

  return (
    <DashboardLayout
      title="Incident Timeline"
      breadcrumbs={[{ label: "Incident Command" }, { label: "Case Timeline" }]}
    >
      <div className="p-5 max-w-2xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <GitBranch size={20} className="text-accent-purple" />
          <div>
            <h1 className="font-heading font-bold text-2xl text-white">Incident Timeline</h1>
            <p className="text-slate-500 text-xs flex items-center gap-1.5 mt-0.5">
              <code className="text-accent-cyan">{caseRef}</code>
              <span>·</span>
              <span>{TIMELINE.length} events logged</span>
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-white/8" />

          <div className="space-y-0">
            {TIMELINE.map((event, i) => {
              const cfg = TYPE_CONFIG[event.type];
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex gap-4 pb-6 last:pb-0 relative"
                >
                  {/* Dot */}
                  <div className="flex-shrink-0 z-10 mt-1">
                    <div className={`w-12 h-12 rounded-full border flex items-center justify-center ${cfg.bg} ${cfg.color}`}>
                      {cfg.icon}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 glass-panel rounded-2xl border border-white/8 p-4 hover:border-white/15 transition-all">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-white font-semibold text-sm">{event.title}</p>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color} flex-shrink-0 whitespace-nowrap capitalize`}>
                        {event.type}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed mb-2">{event.detail}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-600">
                      <Clock size={9} />
                      <span>{new Date(event.time).toLocaleTimeString("en-IN", { timeStyle: "medium" })}</span>
                      <span>·</span>
                      <span className={cfg.color}>{event.actor}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Current state indicator */}
            <div className="flex gap-4 relative">
              <div className="flex-shrink-0 z-10">
                <div className="w-12 h-12 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-accent-cyan animate-pulse" />
                </div>
              </div>
              <div className="flex-1 flex items-center py-3">
                <span className="text-accent-cyan text-xs font-semibold">Investigation Active · Ongoing</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default IncidentTimeline;
