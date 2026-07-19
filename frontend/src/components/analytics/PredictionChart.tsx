/**
 * PredictionChart.tsx
 * Displays future crime growth predictions and threat levels.
 */
import { TrendingUp, BarChart3 } from "lucide-react";
import type { PredictionGrowthItem } from "@/services/analyticsService";

const STATIC_PREDICTIONS: PredictionGrowthItem[] = [
  { scam_type: "Digital Arrest", expected_growth_percentage: 124, confidence_level: 91 },
  { scam_type: "UPI Merchant QR Fraud", expected_growth_percentage: 87, confidence_level: 85 },
  { scam_type: "Fake Telegram Drops", expected_growth_percentage: 64, confidence_level: 78 },
];

export const PredictionChart = () => {
  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 size={14} className="text-accent-cyan" />
          <h3 className="text-white font-heading font-semibold text-xs">Predictive Scam Growths</h3>
        </div>
        <span className="text-[10px] text-slate-500 font-semibold uppercase">Next 3 Months</span>
      </div>

      <div className="space-y-3.5">
        {STATIC_PREDICTIONS.map((item, i) => (
          <div key={i} className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="font-semibold">{item.scam_type}</span>
              <span className="text-red-400 font-bold font-heading flex items-center gap-0.5"><TrendingUp size={11} /> +{item.expected_growth_percentage}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-red-500" style={{ width: `${Math.min(item.expected_growth_percentage / 1.5, 100)}%` }} />
            </div>
            <p className="text-slate-500 text-[9px] text-right font-medium">Confidence: {item.confidence_level}%</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PredictionChart;
