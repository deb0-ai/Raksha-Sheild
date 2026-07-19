/**
 * AIRecommendationCard.tsx
 * AI-powered case prioritization and investigation recommendation widget.
 */
import { motion } from "framer-motion";
import { Brain, ChevronRight, Star, AlertTriangle, Percent, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAIQueue } from "@/hooks/usePoliceData";

// Static fallback recommendations
const FALLBACK_RECS = [
  {
    case_number: "RS-2024-001234",
    case_id: "1",
    risk_score: 94,
    fraud_type: "UPI Fraud Network",
    confidence: 91,
    summary: "Coordinated UPI fraud ring with 14 victim accounts. Immediate intervention recommended.",
    suggested_actions: ["Freeze suspect UPI IDs", "Issue lookout notice"],
  },
  {
    case_number: "RS-2024-001198",
    case_id: "2",
    risk_score: 87,
    fraud_type: "Digital Arrest",
    confidence: 88,
    summary: "Victim impersonation by fake CBI officer. Voice analysis confirms synthetic voice.",
    suggested_actions: ["Analyze call records", "Coordinate with telecom"],
  },
  {
    case_number: "RS-2024-001156",
    case_id: "3",
    risk_score: 79,
    fraud_type: "Investment Fraud",
    confidence: 85,
    summary: "Fake trading app targeting elderly investors. 23 complaints in same network.",
    suggested_actions: ["Seize app servers", "Notify SEBI"],
  },
];

export const AIRecommendationCard = () => {
  const navigate = useNavigate();
  const { data: aiQueue } = useAIQueue();

  const recs = (aiQueue && aiQueue.length > 0)
    ? aiQueue.slice(0, 3).map(r => ({
        case_number: r.case_number,
        case_id: r.case_id,
        risk_score: r.risk_score,
        fraud_type: r.fraud_type,
        confidence: r.confidence,
        summary: r.summary,
        suggested_actions: r.suggested_actions?.slice(0, 2) ?? [],
      }))
    : FALLBACK_RECS;

  return (
    <div className="glass-panel rounded-2xl border border-accent-purple/15 bg-accent-purple/3 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-accent-purple rounded-full animate-pulse" />
          <Brain size={15} className="text-accent-purple" />
          <h3 className="font-heading font-semibold text-white text-sm">AI Priority Recommendations</h3>
        </div>
        <button
          onClick={() => navigate("/dashboard/police/ai-investigation")}
          className="text-xs text-accent-purple hover:text-accent-cyan flex items-center gap-1 transition-colors"
        >
          View all <ChevronRight size={11} />
        </button>
      </div>

      {/* Recommendations */}
      <div className="divide-y divide-white/5">
        {recs.map((rec, i) => {
          const riskColor =
            rec.risk_score >= 90 ? "text-red-400" :
            rec.risk_score >= 75 ? "text-orange-400" :
            "text-yellow-400";

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="px-5 py-4 hover:bg-white/3 transition-colors cursor-pointer group"
              onClick={() => navigate(`/dashboard/police/cases/${rec.case_id}`)}
            >
              <div className="flex items-start gap-3">
                {/* Priority rank */}
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  i === 0 ? "bg-red-400/20 text-red-400" :
                  i === 1 ? "bg-orange-400/20 text-orange-400" :
                  "bg-yellow-400/20 text-yellow-400"
                }`}>
                  <Star size={12} fill="currentColor" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <code className="text-accent-cyan text-xs font-mono">{rec.case_number}</code>
                    <span className="text-xs text-slate-500">{rec.fraud_type}</span>
                  </div>

                  <p className="text-slate-300 text-xs leading-relaxed line-clamp-2">{rec.summary}</p>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {rec.suggested_actions.map((action, j) => (
                      <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-accent-purple/10 border border-accent-purple/20 text-accent-purple">
                        → {action}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Risk + Confidence */}
                <div className="text-right flex-shrink-0">
                  <p className={`font-heading font-bold text-lg ${riskColor} leading-none`}>{rec.risk_score}</p>
                  <p className="text-slate-600 text-[10px]">Risk Score</p>
                  <div className="flex items-center gap-0.5 text-[10px] text-slate-500 mt-1 justify-end">
                    <Percent size={8} />
                    <span>{rec.confidence}</span>
                    <span className="text-slate-700">conf.</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-accent-cyan flex items-center gap-1">
                  Open case <ChevronRight size={11} />
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-accent-purple/3 border-t border-white/5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Clock size={11} />
          <span>Updated by Gemini AI · Real-time</span>
        </div>
      </div>
    </div>
  );
};

export default AIRecommendationCard;
