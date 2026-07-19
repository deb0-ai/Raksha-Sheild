/**
 * FinancialFlowChart.tsx
 * Horizontal bank-to-bank UPI flow visualizer. Traces transaction pathways.
 */
import { motion } from "framer-motion";
import { ArrowRight, Building2, User, Landmark, ShieldCheck } from "lucide-react";

interface FlowNode {
  label: string;
  type: "Victim" | "Mule Account" | "Suspect Wallet";
  bank: string;
  amount: string;
  status: "Frozen" | "Transferred" | "Active";
}

const STATIC_FLOW: FlowNode[] = [
  { label: "Siddharth G.", type: "Victim", bank: "HDFC Bank", amount: "₹45,000", status: "Transferred" },
  { label: "Mule Acc Alpha", type: "Mule Account", bank: "SBI Account", amount: "₹45,000", status: "Frozen" },
  { label: "Mule Acc Beta", type: "Mule Account", bank: "ICICI Bank", amount: "₹18,000", status: "Active" },
  { label: "Suspect Wallet", type: "Suspect Wallet", bank: "Crypto exchange", amount: "₹27,000", status: "Active" },
];

export const FinancialFlowChart = () => {
  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Building2 size={16} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Financial Flow Trail</h3>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-2 justify-between">
        {STATIC_FLOW.map((node, i) => (
          <div key={i} className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
            {/* Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              className={`p-3.5 rounded-xl border w-full md:w-44 text-xs space-y-1.5 ${
                node.status === "Frozen" ? "border-green-400/20 bg-green-400/3" : "border-white/5 bg-white/2"
              }`}
            >
              <div className="flex justify-between items-center text-slate-500 font-semibold">
                <span className="uppercase text-[9px] tracking-widest">{node.type}</span>
                <Landmark size={11} />
              </div>
              <div>
                <p className="text-white font-bold leading-tight truncate">{node.label}</p>
                <p className="text-slate-500 text-[10px]">{node.bank}</p>
              </div>
              <div className="flex justify-between items-center pt-1.5 border-t border-white/5 text-[10px]">
                <span className="text-orange-400 font-bold">{node.amount}</span>
                <span className={node.status === "Frozen" ? "text-green-400 font-semibold" : "text-slate-500"}>
                  {node.status}
                </span>
              </div>
            </motion.div>

            {/* Connection Arrow */}
            {i < STATIC_FLOW.length - 1 && (
              <ArrowRight size={16} className="text-slate-700 rotate-90 md:rotate-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FinancialFlowChart;
