/**
 * NodeInspector.tsx
 * Right sidebar detailed inspector panel for selected graph nodes.
 */
import { motion } from "framer-motion";
import { X, ShieldAlert, Key, Phone, Database } from "lucide-react";
import type { GraphNode } from "@/services/graphService";

interface NodeInspectorProps {
  node: GraphNode | null;
  onClose: () => void;
}

export const NodeInspector = ({ node, onClose }: NodeInspectorProps) => {
  if (!node) return null;

  return (
    <motion.div
      initial={{ x: 280, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 280, opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute top-5 right-5 bottom-5 w-72 bg-[#060D1A]/95 backdrop-blur-xl border border-white/8 rounded-2xl flex flex-col z-20 shadow-[0_4px_24px_rgba(0,0,0,0.5)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 bg-white/2">
        <div className="flex items-center gap-2">
          <Database size={13} className="text-accent-cyan" />
          <span className="font-heading font-semibold text-white text-xs">Node Inspector</span>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/5 text-slate-500 hover:text-white transition-colors" aria-label="Close panel">
          <X size={13} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        <div>
          <span className="text-[9px] uppercase tracking-widest text-slate-500 bg-white/5 border border-white/8 px-2 py-0.5 rounded-full inline-block mb-1.5 font-mono">
            {node.type}
          </span>
          <h4 className="text-white font-bold text-sm leading-tight break-all font-mono">
            {node.label}
          </h4>
        </div>

        {/* Risk meter */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] uppercase font-semibold text-slate-500">
            <span>Entity Risk Level</span>
            <span className={node.risk_score > 75 ? "text-red-400 font-bold" : "text-yellow-400"}>
              {node.risk_score}/100
            </span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${node.risk_score > 75 ? "bg-red-500" : "bg-yellow-400"}`} style={{ width: `${node.risk_score}%` }} />
          </div>
        </div>

        {/* Connections details */}
        <div className="grid grid-cols-2 gap-2 text-center py-2.5 border-y border-white/5">
          <div>
            <p className="text-white font-bold font-heading text-sm">{node.cases_connected}</p>
            <p className="text-slate-600 text-[10px]">Connected Cases</p>
          </div>
          <div>
            <p className="text-white font-bold font-heading text-sm">{node.risk_score > 70 ? 4 : 1}</p>
            <p className="text-slate-600 text-[10px]">Linked Rings</p>
          </div>
        </div>

        <p className="text-slate-600 text-[9px]">Additional property listings and graph links trace to investigation workspace dashboards.</p>
      </div>
    </motion.div>
  );
};

export default NodeInspector;
