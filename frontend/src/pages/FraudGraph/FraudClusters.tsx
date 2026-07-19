/**
 * FraudClusters.tsx — Fraud Ring directory listings
 * Community detection catalog displaying active cyber crime networks.
 */
import { RefreshCw, Network } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ClusterCard from "@/components/graph/ClusterCard";
import { useFraudClustersQuery } from "@/hooks/useGraphData";
import type { FraudCluster } from "@/services/graphService";

const STATIC_CLUSTERS: FraudCluster[] = [
  { id: "c1", name: "Cluster Alpha (Delhi CBI Extortions)", node_count: 32, risk_score: 94, mastermind_name: "Amit 'CBI' Kumar", state_nodes: ["Delhi", "Haryana", "UP"] },
  { id: "c2", name: "Cluster Beta (OLX QR Phishers)", node_count: 18, risk_score: 87, mastermind_name: "Ramesh Singh", state_nodes: ["Maharashtra", "Rajasthan"] },
  { id: "c3", name: "Cluster Gamma (Fake Telegram Job Drops)", node_count: 24, risk_score: 82, mastermind_name: "Unknown Daemon", state_nodes: ["Karnataka", "Bihar"] },
];

const FraudClusters = () => {
  const { data: clusters, isLoading, refetch } = useFraudClustersQuery();

  const list = clusters ?? STATIC_CLUSTERS;

  return (
    <DashboardLayout
      title="Fraud Rings"
      breadcrumbs={[{ label: "Fraud Graph" }, { label: "Fraud Rings" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Network size={18} className="text-accent-cyan" />
            <h1 className="font-heading font-bold text-2xl text-white">Detected Fraud Rings</h1>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Catalog */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            [0,1,2].map(i => <div key={i} className="h-44 bg-white/3 rounded-2xl animate-pulse" />)
          ) : (
            list.map((cluster, i) => (
              <ClusterCard key={cluster.id} cluster={cluster} index={i} />
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FraudClusters;
