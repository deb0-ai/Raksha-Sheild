/**
 * KPIOverview.tsx
 * Admin center key performance indicator highlight cards.
 */
import { motion } from "framer-motion";
import { Users, Globe, Building2, AlertTriangle, Shield, CheckCircle } from "lucide-react";
import type { AdminDashboardStats } from "@/services/adminService";

interface KPIOverviewProps {
  stats?: AdminDashboardStats;
}

export const KPIOverview = ({ stats }: KPIOverviewProps) => {
  const cards = [
    { label: "Total Citizens", value: stats?.total_citizens ?? 84521, desc: "Registered accounts", icon: <Users size={16} />, color: "text-accent-blue" },
    { label: "Connected Officers", value: stats?.police_officers ?? 872, desc: "Active agents on platform", icon: <Shield size={16} />, color: "text-green-400" },
    { label: "States Integrated", value: stats?.states_connected ?? 28, desc: "National state nodes", icon: <Globe size={16} />, color: "text-accent-cyan" },
    { label: "Cities Operational", value: stats?.cities_covered ?? 456, desc: "Urban centers linked", icon: <Building2 size={16} />, color: "text-yellow-400" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="glass-panel rounded-2xl p-4 border border-white/5 bg-gradient-to-br from-white/3 to-transparent"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className={card.color}>{card.icon}</span>
            <span className="text-slate-500 text-xs font-semibold">{card.label}</span>
          </div>
          <p className="text-white font-heading font-bold text-xl">{card.value.toLocaleString()}</p>
          <p className="text-slate-600 text-[10px] mt-1">{card.desc}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default KPIOverview;
