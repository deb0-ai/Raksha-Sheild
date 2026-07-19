/**
 * QuickActionCards.tsx
 * Animated grid of quick action buttons for citizens.
 */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  PlusCircle, Shield, Banknote, MessageSquare,
  Phone, Search, ArrowRight,
} from "lucide-react";

interface Action {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  gradient: string;
  border: string;
  iconColor: string;
  highlight?: boolean;
}

const ACTIONS: Action[] = [
  {
    id: "new-complaint",
    label: "Report Cyber Crime",
    description: "File a new complaint and start the investigation process",
    icon: <PlusCircle size={22} />,
    path: "/citizen/complaints/new",
    gradient: "from-accent-cyan/10 to-accent-blue/5",
    border: "border-accent-cyan/20 hover:border-accent-cyan/40",
    iconColor: "text-accent-cyan bg-accent-cyan/10",
    highlight: true,
  },
  {
    id: "scam-check",
    label: "Check Suspicious Message",
    description: "AI-powered analysis of suspicious texts, emails or calls",
    icon: <Shield size={22} />,
    path: "/citizen/scam-checker",
    gradient: "from-accent-purple/10 to-accent-blue/5",
    border: "border-accent-purple/20 hover:border-accent-purple/40",
    iconColor: "text-accent-purple bg-accent-purple/10",
  },
  {
    id: "counterfeit",
    label: "Verify Currency",
    description: "Upload banknote image to check for counterfeits using AI",
    icon: <Banknote size={22} />,
    path: "/citizen/counterfeit",
    gradient: "from-yellow-400/10 to-orange-400/5",
    border: "border-yellow-400/20 hover:border-yellow-400/40",
    iconColor: "text-yellow-400 bg-yellow-400/10",
  },
  {
    id: "ai-chat",
    label: "AI Safety Assistant",
    description: "Get instant guidance on fraud prevention in your language",
    icon: <MessageSquare size={22} />,
    path: "/chatbot",
    gradient: "from-green-400/10 to-accent-cyan/5",
    border: "border-green-400/20 hover:border-green-400/40",
    iconColor: "text-green-400 bg-green-400/10",
  },
  {
    id: "emergency",
    label: "Emergency Helpline",
    description: "Connect to cyber police and national cybercrime helplines",
    icon: <Phone size={22} />,
    path: "/citizen/emergency",
    gradient: "from-red-400/10 to-orange-400/5",
    border: "border-red-400/20 hover:border-red-400/40",
    iconColor: "text-red-400 bg-red-400/10",
  },
  {
    id: "track",
    label: "Track Complaint",
    description: "View real-time status updates on your filed complaints",
    icon: <Search size={22} />,
    path: "/citizen/complaints/status",
    gradient: "from-accent-blue/10 to-accent-purple/5",
    border: "border-accent-blue/20 hover:border-accent-blue/40",
    iconColor: "text-accent-blue bg-accent-blue/10",
  },
];

export const QuickActionCards = () => {
  const navigate = useNavigate();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading font-semibold text-white text-base">Quick Actions</h2>
        <span className="text-xs text-slate-500">Your safety toolkit</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {ACTIONS.map((action, i) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -5, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(action.path)}
            className={`
              group text-left glass-panel rounded-2xl p-5 border ${action.border}
              bg-gradient-to-br ${action.gradient}
              transition-all duration-300 cursor-pointer
              ${action.highlight ? "ring-1 ring-accent-cyan/10" : ""}
            `}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${action.iconColor} group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <ArrowRight
                size={15}
                className="text-slate-600 group-hover:text-slate-300 group-hover:translate-x-1 transition-all mt-1"
              />
            </div>
            <p className="font-heading font-semibold text-white text-sm mb-1">{action.label}</p>
            <p className="text-slate-500 text-xs leading-relaxed">{action.description}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default QuickActionCards;
