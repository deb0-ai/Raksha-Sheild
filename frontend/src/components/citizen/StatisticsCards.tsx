/**
 * StatisticsCards.tsx
 * Animated counter statistics row for citizen dashboard.
 */
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText, Clock, CheckCircle, Shield, TrendingUp,
} from "lucide-react";
import type { DashboardStats } from "@/services/citizenService";

// Animated counter
const AnimatedNumber = ({ target }: { target: number }) => {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let start = 0;
        const duration = 1200;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
          start += step;
          if (start >= target) { setCurrent(target); clearInterval(timer); }
          else setCurrent(Math.floor(start));
        }, 16);
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{current.toLocaleString()}</span>;
};

// Skeleton
const SkeletonCard = () => (
  <div className="glass-panel rounded-2xl p-5 border border-white/5 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="w-9 h-9 rounded-xl bg-white/5" />
      <div className="w-16 h-5 rounded-full bg-white/5" />
    </div>
    <div className="w-12 h-8 bg-white/5 rounded mb-1" />
    <div className="w-24 h-3 bg-white/5 rounded" />
  </div>
);

interface StatsConfig {
  key: keyof DashboardStats;
  label: string;
  icon: React.ReactNode;
  iconBg: string;
  changeLabel: string;
  changeColor: string;
}

const STATS_CONFIG: StatsConfig[] = [
  {
    key: "total_complaints",
    label: "Total Reports",
    icon: <FileText size={18} className="text-accent-cyan" />,
    iconBg: "bg-accent-cyan/10",
    changeLabel: "Filed by you",
    changeColor: "text-accent-cyan",
  },
  {
    key: "open_complaints",
    label: "Under Review",
    icon: <Clock size={18} className="text-yellow-400" />,
    iconBg: "bg-yellow-400/10",
    changeLabel: "Awaiting response",
    changeColor: "text-yellow-400",
  },
  {
    key: "resolved_complaints",
    label: "Cases Resolved",
    icon: <CheckCircle size={18} className="text-green-400" />,
    iconBg: "bg-green-400/10",
    changeLabel: "Successfully closed",
    changeColor: "text-green-400",
  },
  {
    key: "safety_score",
    label: "Safety Score",
    icon: <Shield size={18} className="text-accent-blue" />,
    iconBg: "bg-accent-blue/10",
    changeLabel: "Out of 100",
    changeColor: "text-accent-blue",
  },
];

interface StatisticsCardsProps {
  stats?: DashboardStats;
  loading?: boolean;
}

export const StatisticsCards = ({ stats, loading }: StatisticsCardsProps) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STATS_CONFIG.map((cfg, i) => {
        const value = stats?.[cfg.key] as number ?? 0;
        return (
          <motion.div
            key={cfg.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -4, scale: 1.01 }}
            className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-white/12 transition-all cursor-default"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${cfg.iconBg}`}>{cfg.icon}</div>
              <TrendingUp size={12} className="text-slate-700 mt-1" />
            </div>
            <p className="font-heading font-bold text-white text-2xl mb-0.5">
              <AnimatedNumber target={value} />
              {cfg.key === "safety_score" && <span className="text-sm text-slate-500 ml-1">/100</span>}
            </p>
            <p className="text-slate-500 text-xs">{cfg.label}</p>
            <p className={`text-xs mt-1.5 ${cfg.changeColor}`}>{cfg.changeLabel}</p>
          </motion.div>
        );
      })}
    </div>
  );
};

export default StatisticsCards;
