/**
 * ClusterCard.tsx
 * Details detected fraud rings and coordinate clusters.
 */
import { motion } from "framer-motion";
import { Network, Users, AlertTriangle } from "lucide-react";
import type { FraudCluster } from "@/services/graphService";

interface ClusterCardProps {
  cluster: FraudCluster;
  index: number;
}

export const ClusterCard = ({ cluster, index }: ClusterCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      className={`glass-panel rounded-2xl border p-4.5 flex flex-col justify-between ${
        cluster.risk_score > 80 ? "border-red-400/25 bg-red-400/3" : "border-white/5"
      }`}
    >
      <div>
        <div className="flex justify-between items-start mb-2.5">
          <div className="flex items-center gap-2">
            <Network size={14} className={cluster.risk_score > 80 ? "text-red-400" : "text-accent-cyan"} />
            <h4 className="text-white font-semibold text-xs leading-none">{cluster.name}</h4>
          </div>
          <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
            cluster.risk_score > 80 ? "text-red-400 border-red-400/20 bg-red-400/10" : "text-yellow-400 border-yellow-400/20 bg-yellow-400/10"
          }`}>{cluster.risk_score > 80 ? "Critical" : "High"}</span>
        </div>

        <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
          Community detection algorithms mapped {cluster.node_count} nodes linking suspect accounts.
        </p>

        {cluster.mastermind_name && (
          <p className="text-[10px] text-slate-500 mt-2.5">
            Key Mastermind: <span className="text-white font-mono">{cluster.mastermind_name}</span>
          </p>
        )}
      </div>

      <div className="pt-3 mt-3 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-600">
        <span>Connected States: {cluster.state_nodes.join(", ")}</span>
        <span className={cluster.risk_score > 80 ? "text-red-400 font-bold" : "text-slate-400 font-semibold"}>
          Score: {cluster.risk_score}
        </span>
      </div>
    </motion.div>
  );
};

export default ClusterCard;
