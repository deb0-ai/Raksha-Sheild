/**
 * KPIWidget.tsx
 * Details case resolution rate metrics and average processing times.
 */
import { CheckCircle2, TrendingUp } from "lucide-react";

interface KPIWidgetProps {
  title: string;
  percentage: number;
  subtitle: string;
}

export const KPIWidget = ({ title, percentage, subtitle }: KPIWidgetProps) => {
  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex justify-between items-center text-xs">
        <span className="text-white font-heading font-semibold">{title}</span>
        <CheckCircle2 size={13} className="text-accent-cyan" />
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-heading font-bold text-white">{percentage}%</span>
        <span className="text-[10px] text-green-400 font-bold flex items-center gap-0.5"><TrendingUp size={10} /> +1.2%</span>
      </div>

      <p className="text-slate-500 text-[10px] leading-tight font-medium uppercase tracking-wider">{subtitle}</p>
    </div>
  );
};

export default KPIWidget;
