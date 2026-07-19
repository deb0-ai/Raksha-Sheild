/**
 * ApprovalPanel.tsx
 * Details case report approval workflows and electronic signature matrices.
 */
import { Check, X, ShieldAlert, Award } from "lucide-react";
import { useState } from "react";

export const ApprovalPanel = () => {
  const [status, setStatus] = useState<"Draft" | "Approved" | "Rejected">("Draft");

  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award size={14} className="text-accent-cyan" />
          <h3 className="text-white font-heading font-semibold text-xs">Report Approval workflow</h3>
        </div>
        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${
          status === "Approved" ? "text-green-400 border-green-400/20 bg-green-400/10" :
          status === "Rejected" ? "text-red-400 border-red-400/20 bg-red-400/10" : "text-yellow-400 border-yellow-400/20 bg-yellow-400/10"
        }`}>{status}</span>
      </div>

      <p className="text-slate-500 text-xs">Sign off on generated AI findings or request further verification files.</p>

      <div className="flex gap-2">
        <button
          onClick={() => setStatus("Approved")}
          className="flex-1 bg-green-400/10 border border-green-400/20 text-green-400 font-bold py-2 rounded-xl text-xs hover:bg-green-400/20 flex items-center justify-center gap-1 transition-colors"
        >
          <Check size={12} /> Sign & Approve
        </button>
        <button
          onClick={() => setStatus("Rejected")}
          className="flex-1 bg-red-400/10 border border-red-400/20 text-red-400 font-bold py-2 rounded-xl text-xs hover:bg-red-400/20 flex items-center justify-center gap-1 transition-colors"
        >
          <X size={12} /> Reject Draft
        </button>
      </div>
    </div>
  );
};

export default ApprovalPanel;
