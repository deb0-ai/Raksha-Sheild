/**
 * SafeZoneAnalysis.tsx — Cyber Safety Index Map
 * Evaluates states and districts by safety score, confidence indices, and lower crime numbers.
 */
import { motion } from "framer-motion";
import { ShieldCheck, MapPin, Award } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const SAFE_ZONES = [
  { rank: 1, state: "Kerala", safety_score: 96, confidence_index: 94, category: "Lowest Fraud Density", description: "Excellent cyber awareness indices, quick resolution response times." },
  { rank: 2, state: "Himachal Pradesh", safety_score: 92, confidence_index: 88, category: "Minimal Loss Volume", description: "Low transaction fraud rates, active community screening." },
  { rank: 3, state: "Goa", safety_score: 89, confidence_index: 91, category: "High Resolution Rates", description: "Rapid police task routing, prompt transaction freeze completions." },
];

const SafeZoneAnalysis = () => {
  return (
    <DashboardLayout
      title="GIS Safe Zones"
      breadcrumbs={[{ label: "Geospatial Center" }, { label: "Safe Zone Analysis" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={16} className="text-green-400" />
            <span className="text-green-400 text-xs font-semibold">Safety index audits</span>
          </div>
          <h1 className="font-heading font-bold text-2xl text-white">Cyber Safe Zone Analysis</h1>
          <p className="text-slate-500 text-sm">States and territories evaluated with high citizen confidence scores and low fraud densities.</p>
        </div>

        <div className="space-y-4">
          {SAFE_ZONES.map((zone, i) => (
            <motion.div
              key={zone.rank}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-panel border border-white/5 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start gap-4 hover:border-green-400/20"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-green-400/10 border border-green-400/20 text-green-400 flex items-center justify-center font-bold text-xs">{zone.rank}</span>
                  <span className="text-white font-bold text-sm leading-none">{zone.state}</span>
                  <span className="text-[10px] text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-0.5 rounded-full">
                    {zone.category}
                  </span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed max-w-xl">
                  {zone.description}
                </p>
              </div>

              <div className="text-left sm:text-right flex-shrink-0">
                <p className="text-green-400 font-heading font-bold text-sm flex items-center gap-1"><Award size={12} /> {zone.safety_score}% Safety</p>
                <p className="text-slate-500 text-[10px] mt-1 font-semibold uppercase">Confidence: {zone.confidence_index}%</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SafeZoneAnalysis;
