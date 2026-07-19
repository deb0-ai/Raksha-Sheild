/**
 * ExecutiveSummaryCard.tsx
 * Card display for high-level numbers (complaints, resolution rates, financial leaks).
 */
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface ExecutiveSummaryCardProps {
  label: string;
  value: string;
  change: string;
  isPositive?: boolean;
  icon: React.ReactNode;
}

export const ExecutiveSummaryCard = ({ label, value, change, isPositive = true, icon }: ExecutiveSummaryCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass-panel rounded-2xl border border-white/5 p-5 flex items-center justify-between"
    >
      <div className="space-y-1.5">
        <p className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider">{label}</p>
        <h4 className="text-white font-heading font-bold text-2xl leading-none">{value}</h4>
        <p className={`text-[10px] font-semibold ${isPositive ? "text-green-400" : "text-red-400"}`}>
          {change} vs last month
        </p>
      </div>

      <div className="w-10 h-10 rounded-xl bg-white/3 border border-white/5 flex items-center justify-center text-slate-400">
        {icon}
      </div>
    </motion.div>
  );
};

export default ExecutiveSummaryCard;
