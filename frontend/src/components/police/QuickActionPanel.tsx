/**
 * QuickActionPanel.tsx
 * Operational quick action buttons for police command center.
 */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { UserCheck, Search, FileBarChart, Network, BellRing, Crosshair, Shield, Brain } from "lucide-react";

interface QuickAction {
  id: string;
  label: string;
  desc: string;
  icon: React.ReactNode;
  path: string;
  color: string;
  bg: string;
  border: string;
  urgent?: boolean;
}

const ACTIONS: QuickAction[] = [
  {
    id: "assign",
    label: "Assign Officer",
    desc: "Route critical case",
    icon: <UserCheck size={18} />,
    path: "/dashboard/police/cases",
    color: "text-accent-cyan",
    bg: "bg-accent-cyan/10 hover:bg-accent-cyan/15",
    border: "border-accent-cyan/20 hover:border-accent-cyan/40",
  },
  {
    id: "investigate",
    label: "Open Investigation",
    desc: "Start new inquiry",
    icon: <Search size={18} />,
    path: "/dashboard/police/investigation",
    color: "text-accent-blue",
    bg: "bg-accent-blue/10 hover:bg-accent-blue/15",
    border: "border-accent-blue/20 hover:border-accent-blue/40",
  },
  {
    id: "ai",
    label: "Run AI Analysis",
    desc: "Trigger Gemini AI",
    icon: <Brain size={18} />,
    path: "/dashboard/police/ai-investigation",
    color: "text-accent-purple",
    bg: "bg-accent-purple/10 hover:bg-accent-purple/15",
    border: "border-accent-purple/20 hover:border-accent-purple/40",
  },
  {
    id: "report",
    label: "Generate Report",
    desc: "Export case data",
    icon: <FileBarChart size={18} />,
    path: "/dashboard/police/reports",
    color: "text-green-400",
    bg: "bg-green-400/10 hover:bg-green-400/15",
    border: "border-green-400/20 hover:border-green-400/40",
  },
  {
    id: "graph",
    label: "Fraud Graph",
    desc: "View network",
    icon: <Network size={18} />,
    path: "/dashboard/police/fraud-graph",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10 hover:bg-yellow-400/15",
    border: "border-yellow-400/20 hover:border-yellow-400/40",
  },
  {
    id: "alert",
    label: "Notify Team",
    desc: "Send broadcast",
    icon: <BellRing size={18} />,
    path: "/dashboard/police/alerts",
    color: "text-red-400",
    bg: "bg-red-400/10 hover:bg-red-400/15",
    border: "border-red-400/20 hover:border-red-400/40",
    urgent: true,
  },
  {
    id: "heatmap",
    label: "Crime Heatmap",
    desc: "View hotspots",
    icon: <Crosshair size={18} />,
    path: "/dashboard/police/heatmap",
    color: "text-pink-400",
    bg: "bg-pink-400/10 hover:bg-pink-400/15",
    border: "border-pink-400/20 hover:border-pink-400/40",
  },
  {
    id: "predict",
    label: "AI Predictions",
    desc: "Forecast trends",
    icon: <Shield size={18} />,
    path: "/dashboard/police/prediction",
    color: "text-orange-400",
    bg: "bg-orange-400/10 hover:bg-orange-400/15",
    border: "border-orange-400/20 hover:border-orange-400/40",
  },
];

export const QuickActionPanel = () => {
  const navigate = useNavigate();
  return (
    <div>
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Quick Operations</p>
      <div className="grid grid-cols-2 gap-2">
        {ACTIONS.map((action, i) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(action.path)}
            className={`relative group flex flex-col items-start gap-1.5 p-3 rounded-xl border ${action.bg} ${action.border} transition-all text-left`}
          >
            {action.urgent && (
              <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            )}
            <div className={action.color}>{action.icon}</div>
            <div>
              <p className="text-white text-xs font-semibold leading-tight">{action.label}</p>
              <p className="text-slate-600 text-[10px]">{action.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default QuickActionPanel;
