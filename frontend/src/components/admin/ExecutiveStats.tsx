/**
 * ExecutiveStats.tsx
 * Large numeric cards summarizing National Command statistics.
 */
import { motion } from "framer-motion";
import { Shield, Users, Server, AlertTriangle, FileText, CheckCircle, Network, Brain } from "lucide-react";
import type { AdminDashboardStats } from "@/services/adminService";

interface ExecutiveStatsProps {
  stats?: AdminDashboardStats;
}

export const ExecutiveStats = ({ stats }: ExecutiveStatsProps) => {
  const list = [
    { label: "Total Complaints", value: stats?.total_complaints ?? 38421, icon: <FileText size={18} />, color: "text-accent-cyan", bg: "bg-accent-cyan/10" },
    { label: "Active Investigations", value: stats?.active_investigations ?? 1542, icon: <AlertTriangle size={18} />, color: "text-orange-400", bg: "bg-orange-400/10" },
    { label: "Fraud Networks", value: stats?.fraud_networks_detected ?? 23, icon: <Network size={18} />, color: "text-pink-400", bg: "bg-pink-400/10" },
    { label: "AI Models Active", value: stats?.ai_models_running ?? 4, icon: <Brain size={18} />, color: "text-accent-purple", bg: "bg-accent-purple/10" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {list.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          whileHover={{ y: -3 }}
          className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center justify-between"
        >
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{item.label}</p>
            <p className="text-white font-heading font-bold text-2xl mt-1">{item.value.toLocaleString()}</p>
          </div>
          <div className={`p-3 rounded-xl ${item.bg} ${item.color} flex-shrink-0`}>
            {item.icon}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default ExecutiveStats;
