/**
 * FraudClusterCard.tsx
 * Shows a detected fraud network cluster with node count, risk, and connections.
 */
import { motion } from "framer-motion";
import { Network, Users, Link, AlertTriangle, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Static cluster data — replaced by real data when API returns it
export const MOCK_CLUSTERS = [
  {
    id: "cluster-1",
    label: "UPI Ring Alpha",
    node_count: 34,
    edge_count: 67,
    risk_level: "Critical",
    fraud_type: "UPI Fraud",
    states: ["Maharashtra", "Delhi"],
    victim_count: 234,
    total_amount: 2340000,
  },
  {
    id: "cluster-2",
    label: "Phishing Web Beta",
    node_count: 18,
    edge_count: 29,
    risk_level: "High",
    fraud_type: "Phishing",
    states: ["Karnataka", "Tamil Nadu"],
    victim_count: 89,
    total_amount: 890000,
  },
  {
    id: "cluster-3",
    label: "Investment Scam Gamma",
    node_count: 11,
    edge_count: 21,
    risk_level: "High",
    fraud_type: "Investment Fraud",
    states: ["Gujarat", "UP"],
    victim_count: 56,
    total_amount: 5670000,
  },
];

const RISK_CFG = {
  Critical: { border: "border-red-500/30", bg: "bg-red-500/5", text: "text-red-400", badge: "bg-red-400/10 border-red-400/20 text-red-400" },
  High: { border: "border-orange-400/20", bg: "bg-orange-400/3", text: "text-orange-400", badge: "bg-orange-400/10 border-orange-400/20 text-orange-400" },
  Medium: { border: "border-yellow-400/15", bg: "", text: "text-yellow-400", badge: "bg-yellow-400/10 border-yellow-400/20 text-yellow-400" },
};

interface FraudCluster {
  id: string;
  label: string;
  node_count: number;
  edge_count: number;
  risk_level: string;
  fraud_type: string;
  states: string[];
  victim_count: number;
  total_amount: number;
}

interface FraudClusterCardProps {
  clusters?: FraudCluster[];
}

export const FraudClusterCard = ({ clusters = MOCK_CLUSTERS }: FraudClusterCardProps) => {
  const navigate = useNavigate();

  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Network size={15} className="text-pink-400" />
          <h3 className="font-heading font-semibold text-white text-sm">Active Fraud Clusters</h3>
          <span className="text-xs bg-red-400/10 border border-red-400/20 text-red-400 px-2 py-0.5 rounded-full">
            {clusters.length} networks
          </span>
        </div>
        <button
          onClick={() => navigate("/dashboard/police/fraud-graph")}
          className="text-xs text-accent-cyan hover:underline flex items-center gap-1"
        >
          Graph view <ChevronRight size={11} />
        </button>
      </div>

      <div className="divide-y divide-white/5">
        {clusters.map((cluster, i) => {
          const cfg = RISK_CFG[cluster.risk_level as keyof typeof RISK_CFG] ?? RISK_CFG.Medium;
          return (
            <motion.div
              key={cluster.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`px-5 py-4 ${cfg.bg} hover:bg-white/3 cursor-pointer transition-colors group`}
              onClick={() => navigate("/dashboard/police/fraud-graph")}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${cfg.text.replace("text-", "bg-")}`} />
                    <span className="text-white text-sm font-semibold">{cluster.label}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${cfg.badge}`}>
                      {cluster.risk_level}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs mb-2">{cluster.fraud_type} · {cluster.states.join(", ")}</p>
                  <div className="flex items-center gap-3 text-[10px] text-slate-600">
                    <span className="flex items-center gap-1"><Users size={9} /> {cluster.node_count} nodes</span>
                    <span className="flex items-center gap-1"><Link size={9} /> {cluster.edge_count} connections</span>
                    <span className="flex items-center gap-1"><AlertTriangle size={9} /> {cluster.victim_count} victims</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`font-heading font-bold text-sm ${cfg.text}`}>
                    ₹{(cluster.total_amount / 100000).toFixed(1)}L
                  </p>
                  <p className="text-slate-600 text-[10px]">Lost</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default FraudClusterCard;
