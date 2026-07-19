/**
 * KeywordHighlight.tsx
 * Highlights suspicious words and explains why they are dangerous.
 */
import { motion } from "framer-motion";
import { AlertTriangle, Info } from "lucide-react";

const severityColors = {
  critical: "text-red-400 bg-red-400/10 border-red-400/20",
  high: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
};

interface KeywordHighlightProps {
  keywords?: { word: string; reason: string; severity: "medium" | "high" | "critical" }[];
}

export const KeywordHighlight = ({ keywords = [] }: KeywordHighlightProps) => {
  if (keywords.length === 0) return null;

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-4 space-y-3">
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Semantic Urgency Markers</p>

      <div className="space-y-2">
        {keywords.map((kw, i) => {
          const color = severityColors[kw.severity] ?? severityColors.medium;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0 text-xs"
            >
              <AlertTriangle size={13} className={color.split(" ")[0]} />
              <div className="flex-1">
                <span className="text-white font-mono font-bold">"{kw.word}"</span>
                <span className="text-slate-400 text-xs ml-2">— {kw.reason}</span>
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${color}`}>
                {kw.severity}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default KeywordHighlight;
