/**
 * RelationshipAnalysis.tsx — Shortest Path tracer console
 */
import { useState } from "react";
import { ArrowLeft, RefreshCw, GitBranch } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PathExplorer from "@/components/graph/PathExplorer";
import { useShortestPathQuery } from "@/hooks/useGraphData";

const RelationshipAnalysis = () => {
  const navigate = useNavigate();
  const [nodes, setNodes] = useState<{ src: string; tgt: string } | null>(null);

  const { data: pathData, isLoading } = useShortestPathQuery(nodes?.src || "", nodes?.tgt || "");

  const handleSearch = (src: string, tgt: string) => {
    setNodes({ src, tgt });
  };

  return (
    <DashboardLayout
      title="Path Tracer"
      breadcrumbs={[{ label: "Fraud Graph" }, { label: "Path Tracer" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back
        </button>

        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Relationship Path Analyzer</h1>
          <p className="text-slate-500 text-sm mt-0.5">Traces the shortest connection chain between two suspect entity parameters.</p>
        </div>

        <PathExplorer onSearch={handleSearch} isLoading={isLoading} />

        {pathData && (
          <div className="glass-panel border border-white/5 rounded-2xl p-5 text-xs space-y-3">
            <h3 className="text-white font-heading font-semibold flex items-center gap-1.5">
              <GitBranch size={13} className="text-accent-cyan" /> Calculated Connection Chain
            </h3>
            <div className="space-y-2">
              {pathData.nodes.map((node, i) => (
                <div key={node.id} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white/5 border border-white/8 flex items-center justify-center font-bold text-[10px] text-slate-400">
                    {i + 1}
                  </span>
                  <span className="text-white font-mono">{node.label}</span>
                  <span className="text-[10px] text-slate-600">({node.type})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RelationshipAnalysis;
