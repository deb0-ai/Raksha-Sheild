/**
 * RiskGauge.tsx
 * Semi-circular SVG gauge showing overall national risk index.
 */
import { motion } from "framer-motion";
import { Shield } from "lucide-react";

const RADIUS = 70;
const STROKE = 10;
const CIRCUMFERENCE = Math.PI * RADIUS; // half circle

interface RiskGaugeProps {
  value: number; // 0–100
  label?: string;
  size?: number;
}

export const RiskGauge = ({ value, label = "National Risk Index", size = 180 }: RiskGaugeProps) => {
  const pct = Math.min(100, Math.max(0, value));
  const dashOffset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;

  const color =
    pct >= 80 ? "#EF4444" :
    pct >= 60 ? "#F97316" :
    pct >= 40 ? "#EAB308" : "#34D399";

  const riskLabel =
    pct >= 80 ? "CRITICAL" :
    pct >= 60 ? "HIGH" :
    pct >= 40 ? "MEDIUM" : "LOW";

  const viewBox = `0 0 ${2 * (RADIUS + STROKE + 4)} ${RADIUS + STROKE + 20}`;

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size * 0.6}
        viewBox={viewBox}
        className="overflow-visible"
        aria-label={`${label}: ${value}`}
      >
        {/* Track */}
        <path
          d={`M ${STROKE + 4},${RADIUS + STROKE + 4} A ${RADIUS},${RADIUS} 0 0 1 ${2 * RADIUS + STROKE + 4},${RADIUS + STROKE + 4}`}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        {/* Value arc */}
        <motion.path
          d={`M ${STROKE + 4},${RADIUS + STROKE + 4} A ${RADIUS},${RADIUS} 0 0 1 ${2 * RADIUS + STROKE + 4},${RADIUS + STROKE + 4}`}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
        {/* Center value */}
        <text
          x={RADIUS + STROKE + 4}
          y={RADIUS + STROKE - 2}
          textAnchor="middle"
          fill="white"
          fontSize="28"
          fontWeight="bold"
          fontFamily="var(--font-heading, sans-serif)"
        >
          {pct}
        </text>
        <text
          x={RADIUS + STROKE + 4}
          y={RADIUS + STROKE + 16}
          textAnchor="middle"
          fill={color}
          fontSize="10"
          fontWeight="bold"
          letterSpacing="2"
        >
          {riskLabel}
        </text>
      </svg>
      <div className="flex items-center gap-1.5 mt-1">
        <Shield size={11} style={{ color }} />
        <p className="text-slate-500 text-xs">{label}</p>
      </div>
    </div>
  );
};

export default RiskGauge;
