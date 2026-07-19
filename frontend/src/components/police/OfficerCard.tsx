/**
 * OfficerCard.tsx
 * Officer profile card for the leaderboard and assignment panels.
 */
import { motion } from "framer-motion";
import { Shield, TrendingUp, Clock, Star, CheckCircle, Circle } from "lucide-react";
import type { Officer } from "@/services/policeService";

const STATUS_CONFIG = {
  active: { dot: "bg-green-400", text: "text-green-400", label: "Active" },
  on_leave: { dot: "bg-yellow-400", text: "text-yellow-400", label: "On Leave" },
  inactive: { dot: "bg-slate-500", text: "text-slate-500", label: "Inactive" },
};

interface OfficerCardProps {
  officer: Officer;
  rank?: number;
  onClick?: () => void;
  index?: number;
}

export const OfficerCard = ({ officer, rank, onClick, index = 0 }: OfficerCardProps) => {
  const cfg = STATUS_CONFIG[officer.status] ?? STATUS_CONFIG.inactive;
  const initials = officer.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -3, scale: 1.01 }}
      onClick={onClick}
      className={`glass-panel rounded-2xl p-4 border border-white/5 hover:border-accent-cyan/20 transition-all ${onClick ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start gap-3">
        {/* Rank badge */}
        {rank !== undefined && (
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 font-heading font-bold text-xs ${
            rank === 1 ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/30" :
            rank === 2 ? "bg-slate-300/20 text-slate-300 border border-slate-300/30" :
            rank === 3 ? "bg-orange-700/30 text-orange-400 border border-orange-700/30" :
            "bg-white/5 text-slate-500 border border-white/8"
          }`}>
            {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank}
          </div>
        )}

        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-blue/30 to-accent-purple/20 border border-white/10 flex items-center justify-center font-heading font-bold text-sm text-white">
            {initials}
          </div>
          <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#081120] ${cfg.dot}`} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">{officer.name}</p>
          <p className="text-slate-500 text-xs">{officer.rank} · {officer.department}</p>
          <p className={`text-[10px] ${cfg.text} mt-0.5`}>{cfg.label}</p>
        </div>

        {/* Score */}
        <div className="text-right flex-shrink-0">
          <p className="font-heading font-bold text-accent-cyan text-base">{officer.efficiency_score}</p>
          <p className="text-slate-600 text-[10px]">Efficiency</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/5">
        <div className="text-center">
          <p className="text-white font-semibold text-sm">{officer.active_cases}</p>
          <p className="text-slate-600 text-[10px]">Active</p>
        </div>
        <div className="text-center">
          <p className="text-green-400 font-semibold text-sm">{officer.resolved_cases}</p>
          <p className="text-slate-600 text-[10px]">Resolved</p>
        </div>
        <div className="text-center">
          <p className="text-slate-400 font-semibold text-sm">{officer.avg_resolution_days}d</p>
          <p className="text-slate-600 text-[10px]">Avg. Resolve</p>
        </div>
      </div>
    </motion.div>
  );
};

export default OfficerCard;
