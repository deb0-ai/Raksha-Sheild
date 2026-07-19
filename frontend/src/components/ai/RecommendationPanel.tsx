/**
 * RecommendationPanel.tsx
 * AI intelligence suggestions panel for safety blockings or investigations.
 */
import { motion } from "framer-motion";
import { CheckSquare, ShieldCheck, PhoneCall, AlertCircle } from "lucide-react";

interface RecommendationPanelProps {
  recs?: string[];
}

export const RecommendationPanel = ({ recs = [] }: RecommendationPanelProps) => {
  if (recs.length === 0) return null;

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-5 bg-gradient-to-br from-accent-purple/5 to-transparent">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck size={16} className="text-accent-purple" />
        <h3 className="font-heading font-semibold text-white text-xs">AI Remediation Plan</h3>
      </div>

      <div className="space-y-3">
        {recs.map((rec, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 text-xs"
          >
            <div className="w-5 h-5 rounded-lg bg-[#0E1726] border border-white/8 flex items-center justify-center text-accent-purple flex-shrink-0 mt-0.5 font-bold">
              {i + 1}
            </div>
            <p className="text-slate-300 leading-relaxed">{rec}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecommendationPanel;
