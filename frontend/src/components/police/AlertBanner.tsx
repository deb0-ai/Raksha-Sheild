/**
 * AlertBanner.tsx
 * Critical alert full-width banner — shown when critical alerts are unread.
 */
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveAlerts } from "@/hooks/usePoliceData";

const AlertBanner = () => {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();
  const { data: alerts } = useLiveAlerts(5);

  const criticalUnread = alerts?.filter(a => a.severity === "critical" && !a.is_read) ?? [];

  if (criticalUnread.length === 0 || dismissed) return null;

  const latest = criticalUnread[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="w-full bg-gradient-to-r from-red-900/40 via-red-800/30 to-red-900/40 border-b border-red-500/30 overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-2.5">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-2 h-2 bg-red-400 rounded-full animate-ping" />
            <AlertTriangle size={15} className="text-red-400" />
            <span className="text-red-400 font-heading font-bold text-xs uppercase tracking-wider">
              Critical Alert
            </span>
          </div>
          <p className="text-slate-200 text-xs flex-1 truncate">{latest.title} — {latest.message}</p>
          {criticalUnread.length > 1 && (
            <span className="text-red-400 text-xs flex-shrink-0">+{criticalUnread.length - 1} more</span>
          )}
          <button
            onClick={() => navigate("/dashboard/police/alerts")}
            className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 flex-shrink-0"
          >
            View All <ChevronRight size={11} />
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="text-slate-500 hover:text-slate-300 flex-shrink-0"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AlertBanner;
