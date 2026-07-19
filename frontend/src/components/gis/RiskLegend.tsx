/**
 * RiskLegend.tsx
 * Floating map legend displaying risk colors and case status guides.
 */
import { ShieldAlert } from "lucide-react";

export const RiskLegend = () => {
  const levels = [
    { label: "Critical Threat (85-100)", color: "bg-red-500 shadow-[0_0_8px_#EF4444]" },
    { label: "High Risk (70-84)", color: "bg-orange-500" },
    { label: "Medium Risk (40-69)", color: "bg-yellow-500" },
    { label: "Low Risk (0-39)", color: "bg-green-500" },
  ];

  return (
    <div className="absolute top-5 left-5 bg-[#060D1A]/95 backdrop-blur-xl border border-white/8 rounded-2xl p-4 z-[1000] shadow-[0_4px_24px_rgba(0,0,0,0.4)] w-56 text-xs space-y-2.5">
      <div className="flex items-center gap-1.5 text-white font-heading font-semibold border-b border-white/5 pb-2">
        <ShieldAlert size={13} className="text-accent-cyan" />
        <span>Map Risk Indices</span>
      </div>

      <div className="space-y-2">
        {levels.map((lvl, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <div className={`w-2.5 h-2.5 rounded-full ${lvl.color}`} />
            <span className="text-slate-400 font-medium">{lvl.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RiskLegend;
