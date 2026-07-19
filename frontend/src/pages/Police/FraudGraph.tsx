/**
 * FraudGraph.tsx — Police Command Center
 * Interactive fraud network visualization using React Flow.
 * Node types: phone, upi, bank, email, person, network
 */
import { useCallback, useState, useMemo } from "react";
import ReactFlow, {
  addEdge, Background, BackgroundVariant, Controls, MiniMap,
  useNodesState, useEdgesState, MarkerType,
  type Node, type Edge, type NodeTypes, type Connection,
} from "reactflow";
import "reactflow/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  Network, Search, Filter, ZoomIn, ZoomOut, RotateCcw,
  Phone, CreditCard, Building2, Mail, User, GitBranch,
  Info, X, AlertTriangle, TrendingUp, Bot,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useFraudGraph } from "@/hooks/usePoliceData";
import { AIGraphAnalysisPanel } from "@/components/police/AIGraphAnalysisPanel";

// ─── Node type icons & colors ────────────────────────────────────────────────
const NODE_STYLE = {
  phone: { bg: "#1a3a5c", border: "#00F0FF", icon: <Phone size={14} />, label: "Phone" },
  upi: { bg: "#1a2a4a", border: "#0066FF", icon: <CreditCard size={14} />, label: "UPI ID" },
  bank: { bg: "#1a2d3a", border: "#34D399", icon: <Building2 size={14} />, label: "Bank Account" },
  email: { bg: "#2a1a3a", border: "#A855F7", icon: <Mail size={14} />, label: "Email" },
  person: { bg: "#3a1a1a", border: "#EF4444", icon: <User size={14} />, label: "Person" },
  network: { bg: "#3a2a1a", border: "#F97316", icon: <GitBranch size={14} />, label: "Network" },
};

// Custom node
const FraudNode = ({ data }: { data: { label: string; type: string; risk_score: number; count: number } }) => {
  const style = NODE_STYLE[data.type as keyof typeof NODE_STYLE] ?? NODE_STYLE.phone;
  const riskColor = data.risk_score >= 80 ? "#EF4444" : data.risk_score >= 60 ? "#F97316" : "#EAB308";

  return (
    <div
      className="rounded-xl border-2 p-3 min-w-[120px] max-w-[160px] cursor-pointer"
      style={{ background: style.bg, borderColor: style.border, boxShadow: `0 0 12px ${style.border}30` }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div style={{ color: style.border }}>{style.icon}</div>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: style.border }}>
          {style.label}
        </span>
      </div>
      <p className="text-white text-xs font-mono truncate mb-1.5">{data.label}</p>
      <div className="flex items-center justify-between">
        <span className="text-[10px]" style={{ color: riskColor }}>Risk: {data.risk_score}</span>
        <span className="text-[10px] text-slate-500">{data.count} cases</span>
      </div>
      {/* Risk bar */}
      <div className="h-0.5 bg-white/10 rounded-full mt-1.5 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${data.risk_score}%`, background: riskColor }} />
      </div>
    </div>
  );
};

const nodeTypes: NodeTypes = { fraud: FraudNode };

// ─── Static fallback graph ────────────────────────────────────────────────────
const FALLBACK_NODES: Node[] = [
  { id: "p1", type: "fraud", position: { x: 300, y: 200 }, data: { label: "+91-98XXXXX456", type: "phone", risk_score: 95, count: 14 } },
  { id: "p2", type: "fraud", position: { x: 100, y: 350 }, data: { label: "upi@fraud.com", type: "upi", risk_score: 88, count: 8 } },
  { id: "p3", type: "fraud", position: { x: 500, y: 350 }, data: { label: "+91-77XXXXX789", type: "phone", risk_score: 72, count: 6 } },
  { id: "b1", type: "fraud", position: { x: 200, y: 500 }, data: { label: "XXXX-XXXX-4521", type: "bank", risk_score: 91, count: 12 } },
  { id: "b2", type: "fraud", position: { x: 400, y: 500 }, data: { label: "XXXX-XXXX-8834", type: "bank", risk_score: 84, count: 9 } },
  { id: "pe1", type: "fraud", position: { x: 300, y: 50 }, data: { label: "Ram K. [Suspect]", type: "person", risk_score: 96, count: 18 } },
  { id: "n1", type: "fraud", position: { x: 600, y: 200 }, data: { label: "Ring Alpha", type: "network", risk_score: 89, count: 34 } },
  { id: "e1", type: "fraud", position: { x: 0, y: 200 }, data: { label: "fake@scam.in", type: "email", risk_score: 76, count: 5 } },
];

const edgeStyle = { stroke: "#00F0FF", strokeWidth: 1.5, opacity: 0.6 };

const FALLBACK_EDGES: Edge[] = [
  { id: "e1", source: "pe1", target: "p1", animated: true, style: edgeStyle, label: "uses", markerEnd: { type: MarkerType.ArrowClosed, color: "#00F0FF" } },
  { id: "e2", source: "p1", target: "p2", animated: true, style: { ...edgeStyle, stroke: "#0066FF" }, label: "linked" },
  { id: "e3", source: "p1", target: "p3", style: edgeStyle },
  { id: "e4", source: "p2", target: "b1", animated: true, style: { ...edgeStyle, stroke: "#34D399" }, label: "transfer" },
  { id: "e5", source: "p3", target: "b2", style: { ...edgeStyle, stroke: "#34D399" } },
  { id: "e6", source: "b1", target: "b2", animated: false, style: { ...edgeStyle, stroke: "#EF4444" }, label: "funds" },
  { id: "e7", source: "pe1", target: "n1", style: { ...edgeStyle, stroke: "#F97316" }, label: "controls" },
  { id: "e8", source: "e1", target: "pe1", style: edgeStyle },
];

// ─── Legend ───────────────────────────────────────────────────────────────────
const GraphLegend = () => (
  <div className="absolute bottom-4 left-4 glass-panel rounded-xl border border-white/10 p-3 text-xs z-10 space-y-1.5">
    <p className="text-slate-400 font-semibold mb-2">Node Types</p>
    {Object.entries(NODE_STYLE).map(([key, val]) => (
      <div key={key} className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-sm" style={{ background: val.border + "30", border: `1px solid ${val.border}` }} />
        <span className="text-slate-500">{val.label}</span>
      </div>
    ))}
  </div>
);

// ─── Node detail panel ────────────────────────────────────────────────────────
const NodePanel = ({ node, onClose }: { node: Node | null; onClose: () => void }) => {
  if (!node) return null;
  const d = node.data;
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="absolute top-4 right-4 glass-panel rounded-2xl border border-white/10 p-5 w-72 z-10"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-heading font-semibold text-sm">Node Details</h3>
        <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={14} /></button>
      </div>
      <div className="space-y-3 text-sm">
        <div><p className="text-slate-500 text-xs">Identifier</p><p className="text-white font-mono">{d.label}</p></div>
        <div><p className="text-slate-500 text-xs">Type</p><p className="text-white capitalize">{d.type}</p></div>
        <div>
          <p className="text-slate-500 text-xs">Risk Score</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${d.risk_score >= 80 ? "bg-red-400" : d.risk_score >= 60 ? "bg-orange-400" : "bg-yellow-400"}`}
                style={{ width: `${d.risk_score}%` }} />
            </div>
            <span className={`font-bold ${d.risk_score >= 80 ? "text-red-400" : d.risk_score >= 60 ? "text-orange-400" : "text-yellow-400"}`}>{d.risk_score}</span>
          </div>
        </div>
        <div><p className="text-slate-500 text-xs">Case Appearances</p><p className="text-white font-bold">{d.count} complaints</p></div>
      </div>
    </motion.div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const FraudGraph = () => {
  const { data: graphData, isLoading } = useFraudGraph();
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAI, setShowAI] = useState(false);

  // Build nodes from API data or fallback
  const initialNodes = useMemo<Node[]>(() => {
    if (!graphData?.nodes?.length) return FALLBACK_NODES;
    return graphData.nodes.map((n, i) => ({
      id: n.id,
      type: "fraud",
      position: { x: (i % 4) * 220 + 50, y: Math.floor(i / 4) * 160 + 80 },
      data: { label: n.label, type: n.type, risk_score: n.risk_score, count: n.occurrence_count },
    }));
  }, [graphData]);

  const initialEdges = useMemo<Edge[]>(() => {
    if (!graphData?.edges?.length) return FALLBACK_EDGES;
    return graphData.edges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.relationship,
      animated: e.weight > 3,
      style: edgeStyle,
      markerEnd: { type: MarkerType.ArrowClosed, color: "#00F0FF" },
    }));
  }, [graphData]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (connection: Connection) => setEdges(eds => addEdge(connection, eds)),
    [setEdges]
  );

  return (
    <DashboardLayout
      title="Fraud Network Graph"
      breadcrumbs={[{ label: "Command Center" }, { label: "Fraud Graph" }]}
    >
      <div className="flex flex-col h-[calc(100vh-120px)]">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 flex-shrink-0 bg-[#060D1A]">
          <div className="flex items-center gap-3">
            <Network size={18} className="text-accent-cyan" />
            <h1 className="font-heading font-bold text-white">Fraud Network Graph</h1>
            <span className="text-xs text-slate-500">{nodes.length} nodes · {edges.length} edges</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search node…"
                className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder:text-slate-600 text-xs focus:outline-none focus:border-accent-cyan/30 w-40" />
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <AlertTriangle size={11} className="text-red-400" />
              <span>Critical risk nodes</span>
              <span className="text-red-400 font-bold">{nodes.filter(n => n.data.risk_score >= 80).length}</span>
            </div>
            <button 
              onClick={() => setShowAI(!showAI)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-semibold ${
                showAI 
                  ? "bg-orange-500/20 border-orange-500/50 text-orange-400" 
                  : "bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20"
              }`}
            >
              <Bot size={14} />
              AI Insights
            </button>
          </div>
        </div>

        {/* Graph area */}
        <div className="flex-1 relative">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Network size={40} className="text-accent-cyan/30 mx-auto mb-4 animate-pulse" />
                <p className="text-slate-500">Loading fraud graph…</p>
              </div>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes.filter(n => !searchTerm || n.data.label.toLowerCase().includes(searchTerm.toLowerCase()))}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              onNodeClick={(_, node) => setSelectedNode(node)}
              fitView
              style={{ background: "#060D1A" }}
              proOptions={{ hideAttribution: true }}
            >
              <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.04)" />
              <Controls className="!bg-[#081120] !border-white/10 !rounded-xl" />
              <MiniMap className="!bg-[#040C18] !border-white/10 !rounded-xl" nodeStrokeColor="#00F0FF" nodeColor="#081120" />
            </ReactFlow>
          )}

          <GraphLegend />

          <AnimatePresence>
            {selectedNode && (
              <NodePanel node={selectedNode} onClose={() => setSelectedNode(null)} />
            )}
            {showAI && (
              <AIGraphAnalysisPanel nodes={nodes} edges={edges} onClose={() => setShowAI(false)} />
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FraudGraph;
