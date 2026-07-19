/**
 * SafetyScoreCard.tsx
 * Circular progress ring showing citizen safety score with breakdown.
 */
import { motion } from "framer-motion";
import { Shield, TrendingUp, TrendingDown, Minus } from "lucide-react";

const CIRCUMFERENCE = 2 * Math.PI * 54; // r=54

interface SafetyScoreCardProps {
  score: number;
  previousScore?: number;
  loading?: boolean;
}

const ScoreRing = ({ score }: { score: number }) => {
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;
  const color =
    score >= 80 ? "#34D399" :
    score >= 60 ? "#FBBF24" :
    "#F87171";

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        {/* Track */}
        <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        {/* Progress */}
        <motion.circle
          cx="60" cy="60" r="54"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      {/* Center value */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Shield size={18} style={{ color }} />
        <motion.p
          className="font-heading font-bold text-3xl text-white leading-tight mt-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {score}
        </motion.p>
      </div>
    </div>
  );
};

const factors = [
  { label: "Reports Filed", desc: "Contributing to safety", score: 90, color: "bg-accent-cyan" },
  { label: "Timely Updates", desc: "Responding to queries", score: 75, color: "bg-accent-blue" },
  { label: "Account Security", desc: "Password & 2FA", score: 80, color: "bg-green-400" },
];

export const SafetyScoreCard = ({
  score = 85, previousScore, loading,
}: SafetyScoreCardProps) => {
  const delta = previousScore !== undefined ? score - previousScore : null;

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-5 border border-white/5 animate-pulse">
        <div className="w-36 h-36 rounded-full bg-white/5 mx-auto mb-4" />
        <div className="space-y-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-3 bg-white/5 rounded" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-5 border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-accent-cyan" />
          <h3 className="font-heading font-semibold text-white text-sm">Safety Score</h3>
        </div>
        {delta !== null && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
            delta > 0 ? "text-green-400 bg-green-400/10" :
            delta < 0 ? "text-red-400 bg-red-400/10" :
            "text-slate-400 bg-slate-400/10"
          }`}>
            {delta > 0 ? <TrendingUp size={11} /> : delta < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
            {Math.abs(delta)}
          </div>
        )}
      </div>

      <ScoreRing score={score} />

      <p className="text-center text-xs text-slate-500 mt-3 mb-5">
        {score >= 80 ? "🟢 Excellent — Keep it up!" :
         score >= 60 ? "🟡 Good — Room to improve" :
         "🔴 Needs attention"}
      </p>

      {/* Factor breakdown */}
      <div className="space-y-3">
        {factors.map((f) => (
          <div key={f.label}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">{f.label}</span>
              <span className="text-slate-500">{f.score}%</span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${f.color}`}
                initial={{ width: 0 }}
                animate={{ width: `${f.score}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SafetyScoreCard;
