/**
 * PoliceStatCards.tsx
 * Animated stats row for the Police Command Center.
 * 7 key operational metrics.
 */
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileText, AlertTriangle, Search, CheckCircle, Users, Brain, Network, TrendingUp, TrendingDown } from "lucide-react";
import type { PoliceDashboardStats } from "@/services/policeService";

// Animated number counter
const Counter = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      const dur = 1000;
      const step = target / (dur / 16);
      let cur = 0;
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) { setVal(target); clearInterval(t); }
        else setVal(Math.floor(cur));
      }, 16);
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
};

interface StatConfig {
  key: keyof PoliceDashboardStats;
  label: string;
  icon: React.ReactNode;
  iconBg: string;
  suffix?: string;
  accentColor: string;
  critical?: boolean; // red if > 0
}

const STATS: StatConfig[] = [
  { key: "total_complaints", label: "Total Cases", icon: <FileText size={16} />, iconBg: "bg-accent-cyan/10", accentColor: "text-accent-cyan" },
  { key: "critical_cases", label: "Critical", icon: <AlertTriangle size={16} />, iconBg: "bg-red-400/10", accentColor: "text-red-400", critical: true },
  { key: "active_investigations", label: "Investigations", icon: <Search size={16} />, iconBg: "bg-orange-400/10", accentColor: "text-orange-400" },
  { key: "resolved_today", label: "Resolved Today", icon: <CheckCircle size={16} />, iconBg: "bg-green-400/10", accentColor: "text-green-400" },
  { key: "active_officers", label: "Active Officers", icon: <Users size={16} />, iconBg: "bg-accent-blue/10", accentColor: "text-accent-blue" },
  { key: "ai_investigations_running", label: "AI Running", icon: <Brain size={16} />, iconBg: "bg-accent-purple/10", accentColor: "text-accent-purple" },
  { key: "fraud_networks_detected", label: "Fraud Networks", icon: <Network size={16} />, iconBg: "bg-pink-400/10", accentColor: "text-pink-400" },
];

const SkeletonCard = () => (
  <div className="animate-pulse glass-panel rounded-2xl p-4 border border-white/5">
    <div className="flex items-start justify-between mb-3">
      <div className="w-8 h-8 rounded-xl bg-white/5" />
      <div className="w-10 h-4 bg-white/5 rounded" />
    </div>
    <div className="w-16 h-7 bg-white/5 rounded mb-1" />
    <div className="w-20 h-3 bg-white/5 rounded" />
  </div>
);

interface PoliceStatCardsProps {
  stats?: PoliceDashboardStats;
  loading?: boolean;
}

export const PoliceStatCards = ({ stats, loading }: PoliceStatCardsProps) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {STATS.map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
      {STATS.map((cfg, i) => {
        const value = stats?.[cfg.key] as number ?? 0;
        const isCriticalNonZero = cfg.critical && value > 0;
        return (
          <motion.div
            key={cfg.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -3, scale: 1.02 }}
            className={`glass-panel rounded-2xl p-4 border transition-all cursor-default ${
              isCriticalNonZero
                ? "border-red-500/30 bg-red-500/3 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                : "border-white/5 hover:border-white/12"
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-xl ${cfg.iconBg} ${cfg.accentColor}`}>
                {cfg.icon}
              </div>
              {isCriticalNonZero && (
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
              )}
            </div>
            <p className={`font-heading font-bold text-2xl text-white`}>
              <Counter target={value} suffix={cfg.suffix ?? ""} />
            </p>
            <p className="text-slate-500 text-xs mt-0.5">{cfg.label}</p>
            <div className={`flex items-center gap-1 text-[10px] mt-1.5 ${cfg.accentColor}`}>
              {value > 0 ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
              Live
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default PoliceStatCards;
