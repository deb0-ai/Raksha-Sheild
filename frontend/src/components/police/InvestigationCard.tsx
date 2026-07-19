/**
 * InvestigationCard.tsx
 * Kanban-style case card for the investigation board.
 */
import { motion } from "framer-motion";
import { Calendar, User, Brain, ArrowRight, Hash, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { PoliceCase } from "@/services/policeService";

const PRIORITY_CONFIG = {
  Critical: { border: "border-red-500/40", bg: "bg-red-500/5", text: "text-red-400", dot: "bg-red-400" },
  High: { border: "border-orange-400/30", bg: "bg-orange-400/3", text: "text-orange-400", dot: "bg-orange-400" },
  Medium: { border: "border-yellow-400/20", bg: "", text: "text-yellow-400", dot: "bg-yellow-400" },
  Low: { border: "border-white/5", bg: "", text: "text-slate-500", dot: "bg-slate-500" },
};

interface InvestigationCardProps {
  c: PoliceCase;
  index?: number;
}

export const InvestigationCard = ({ c, index = 0 }: InvestigationCardProps) => {
  const navigate = useNavigate();
  const cfg = PRIORITY_CONFIG[c.priority] ?? PRIORITY_CONFIG.Low;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -3, scale: 1.01 }}
      onClick={() => navigate(`/dashboard/police/cases/${c.id}`)}
      className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4 cursor-pointer group transition-all`}
    >
      {/* Priority + Case num */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          <code className="text-accent-cyan text-[10px] font-mono">{c.case_number}</code>
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border border-current ${cfg.text}`}>
          {c.priority}
        </span>
      </div>

      {/* Title */}
      <p className="text-white text-xs font-semibold leading-snug mb-2 line-clamp-2">{c.title}</p>
      <p className="text-slate-500 text-[10px] mb-3">{c.complaint_type}</p>

      {/* Risk bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-[10px] mb-1">
          <span className="text-slate-600">Risk</span>
          <span className={cfg.text}>{c.risk_score}</span>
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${c.risk_score >= 80 ? "bg-red-400" : c.risk_score >= 60 ? "bg-orange-400" : "bg-yellow-400"}`}
            initial={{ width: 0 }}
            animate={{ width: `${c.risk_score}%` }}
            transition={{ duration: 0.6, delay: index * 0.05 + 0.2 }}
          />
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center justify-between text-[10px] text-slate-600">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-0.5"><Calendar size={8} /> {new Date(c.incident_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
          {c.assigned_officer_name && (
            <span className="flex items-center gap-0.5"><User size={8} /> {c.assigned_officer_name.split(" ")[0]}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {c.ai_confidence && <Brain size={8} className="text-accent-purple" />}
          {c.transaction_amount && (
            <span className="text-orange-400">₹{(c.transaction_amount / 1000).toFixed(0)}k</span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end mt-2 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] text-accent-cyan">Open</span>
        <ArrowRight size={9} className="text-accent-cyan" />
      </div>
    </motion.div>
  );
};

export default InvestigationCard;
