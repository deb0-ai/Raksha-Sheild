/**
 * ComplaintCard.tsx
 * Individual complaint card with risk score, status, progress bar.
 */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Calendar, User, ArrowRight, AlertTriangle, CheckCircle, Clock, FileSearch } from "lucide-react";
import type { Complaint } from "@/services/citizenService";

// Risk score chip
const RiskBadge = ({ score }: { score: number }) => {
  const level =
    score >= 80 ? { label: "Critical", bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" } :
    score >= 60 ? { label: "High", bg: "bg-orange-400/10", text: "text-orange-400", border: "border-orange-400/20" } :
    score >= 40 ? { label: "Medium", bg: "bg-yellow-400/10", text: "text-yellow-400", border: "border-yellow-400/20" } :
    { label: "Low", bg: "bg-green-400/10", text: "text-green-400", border: "border-green-400/20" };

  return (
    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold ${level.bg} ${level.text} ${level.border}`}>
      <div className={`w-1.5 h-1.5 rounded-full bg-current`} />
      {level.label} {score}
    </div>
  );
};

// Status badge
const StatusBadge = ({ status }: { status: Complaint["status"] }) => {
  const map: Record<string, { icon: React.ReactNode; color: string }> = {
    "Pending": { icon: <Clock size={11} />, color: "text-slate-400 bg-slate-400/10 border-slate-400/20" },
    "In Progress": { icon: <AlertTriangle size={11} />, color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20" },
    "Under Investigation": { icon: <FileSearch size={11} />, color: "text-accent-blue bg-accent-blue/10 border-accent-blue/20" },
    "Resolved": { icon: <CheckCircle size={11} />, color: "text-green-400 bg-green-400/10 border-green-400/20" },
    "Closed": { icon: <CheckCircle size={11} />, color: "text-slate-500 bg-slate-500/10 border-slate-500/20" },
    "Rejected": { icon: <AlertTriangle size={11} />, color: "text-red-400 bg-red-400/10 border-red-400/20" },
  };
  const s = map[status] ?? map["Pending"];
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${s.color}`}>
      {s.icon}
      {status}
    </div>
  );
};

interface ComplaintCardProps {
  complaint: Complaint;
  index?: number;
}

export const ComplaintCard = ({ complaint, index = 0 }: ComplaintCardProps) => {
  const navigate = useNavigate();

  const progressColor =
    complaint.risk_score >= 80 ? "bg-red-400" :
    complaint.risk_score >= 60 ? "bg-orange-400" :
    complaint.risk_score >= 40 ? "bg-yellow-400" :
    "bg-green-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -3, scale: 1.005 }}
      className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-accent-cyan/20 transition-all cursor-pointer group"
      onClick={() => navigate(`/citizen/complaints/${complaint.id}`)}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <code className="text-accent-cyan text-xs font-mono font-semibold">
              {complaint.case_number}
            </code>
            <RiskBadge score={complaint.risk_score} />
          </div>
          <p className="text-white font-medium text-sm truncate">{complaint.title}</p>
          <p className="text-slate-500 text-xs mt-0.5">{complaint.complaint_type}</p>
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span>Investigation Progress</span>
          <span className="font-medium text-slate-400">{complaint.progress_percentage}%</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${progressColor}`}
            initial={{ width: 0 }}
            animate={{ width: `${complaint.progress_percentage}%` }}
            transition={{ duration: 0.8, delay: index * 0.06 + 0.2, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Calendar size={11} />
            {new Date(complaint.incident_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </span>
          {complaint.assigned_officer && (
            <span className="flex items-center gap-1">
              <User size={11} />
              {complaint.assigned_officer}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-accent-cyan opacity-0 group-hover:opacity-100 transition-opacity">
          View <ArrowRight size={11} />
        </div>
      </div>
    </motion.div>
  );
};

export default ComplaintCard;
