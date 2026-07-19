/**
 * CriticalAlertCard.tsx
 * Single alert card for the Live Alerts panel.
 * Severity-adaptive styles.
 */
import { motion } from "framer-motion";
import { AlertTriangle, Zap, Info, Shield, ExternalLink, Check, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { LiveAlert } from "@/services/policeService";

const SEVERITY_CONFIG = {
  critical: {
    border: "border-red-500/30 hover:border-red-500/50",
    bg: "bg-red-500/5",
    icon: <AlertTriangle size={15} className="text-red-400" />,
    label: "CRITICAL",
    labelColor: "text-red-400 bg-red-400/10 border-red-400/20",
    pulse: "bg-red-400",
    glow: "shadow-[0_0_12px_rgba(239,68,68,0.15)]",
  },
  high: {
    border: "border-orange-400/20 hover:border-orange-400/40",
    bg: "bg-orange-400/3",
    icon: <Zap size={15} className="text-orange-400" />,
    label: "HIGH",
    labelColor: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    pulse: "bg-orange-400",
    glow: "shadow-[0_0_8px_rgba(251,146,60,0.1)]",
  },
  warning: {
    border: "border-yellow-400/20 hover:border-yellow-400/40",
    bg: "bg-yellow-400/3",
    icon: <Shield size={15} className="text-yellow-400" />,
    label: "WARNING",
    labelColor: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    pulse: "bg-yellow-400",
    glow: "",
  },
  info: {
    border: "border-accent-blue/15 hover:border-accent-blue/30",
    bg: "bg-accent-blue/3",
    icon: <Info size={15} className="text-accent-blue" />,
    label: "INFO",
    labelColor: "text-accent-blue bg-accent-blue/10 border-accent-blue/20",
    pulse: "bg-accent-blue",
    glow: "",
  },
};

const ALERT_TYPE_LABELS: Record<string, string> = {
  new_complaint: "New Complaint",
  fraud_cluster: "Fraud Cluster",
  repeat_offender: "Repeat Offender",
  counterfeit: "Counterfeit",
  ai_flag: "AI Flagged",
  system: "System",
};

interface CriticalAlertCardProps {
  alert: LiveAlert;
  index?: number;
  onMarkRead?: (id: string) => void;
  compact?: boolean;
}

export const CriticalAlertCard = ({
  alert, index = 0, onMarkRead, compact = false,
}: CriticalAlertCardProps) => {
  const navigate = useNavigate();
  const cfg = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;

  const timeAgo = (() => {
    const diff = Date.now() - new Date(alert.created_at).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  })();

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`rounded-2xl border ${cfg.border} ${cfg.bg} ${cfg.glow} p-${compact ? "3" : "4"} transition-all group relative overflow-hidden`}
    >
      {/* Unread indicator */}
      {!alert.is_read && (
        <div className={`absolute top-3 right-3 w-2 h-2 rounded-full ${cfg.pulse} animate-pulse`} />
      )}

      <div className={`flex items-start gap-3 ${compact ? "gap-2" : ""}`}>
        <div className="flex-shrink-0 mt-0.5">{cfg.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border tracking-wider ${cfg.labelColor}`}>
              {cfg.label}
            </span>
            <span className="text-[10px] text-slate-600 bg-white/4 px-2 py-0.5 rounded border border-white/8">
              {ALERT_TYPE_LABELS[alert.alert_type] ?? alert.alert_type}
            </span>
          </div>
          <p className={`text-white font-semibold ${compact ? "text-xs" : "text-sm"} leading-tight`}>{alert.title}</p>
          {!compact && (
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">{alert.message}</p>
          )}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2 text-[10px] text-slate-600">
              <Clock size={9} />
              {timeAgo}
              {alert.region && <span>· {alert.region}</span>}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {!alert.is_read && onMarkRead && (
                <button
                  onClick={(e) => { e.stopPropagation(); onMarkRead(alert.id); }}
                  className="p-1 rounded hover:bg-white/8 text-slate-500 hover:text-green-400 transition-colors"
                  aria-label="Mark read"
                >
                  <Check size={11} />
                </button>
              )}
              {alert.case_id && (
                <button
                  onClick={() => navigate(`/dashboard/police/cases/${alert.case_id}`)}
                  className="p-1 rounded hover:bg-white/8 text-slate-500 hover:text-accent-cyan transition-colors"
                  aria-label="View case"
                >
                  <ExternalLink size={11} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CriticalAlertCard;
