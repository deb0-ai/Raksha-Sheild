/**
 * ThreatLibrary.tsx — Dynamic Threat Intelligence Database
 * Catalog of known scam patterns, methodology, and targets.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, RefreshCw, BookOpen, AlertTriangle, ShieldCheck, Target, ArrowRight } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useThreatLibrary } from "@/hooks/useAIData";
import type { ThreatPattern } from "@/services/aiService";

// Static fallback
const STATIC_LIBRARY: ThreatPattern[] = [
  { id: "t1", name: "CBI / Police Digital Arrest", category: "Digital Arrest", methodology: "Suspect impersonates law officer via video call, showing fake arrest warrant. Demands citizen stays on call while transferring cash to secret verify account.", target_audience: "Elderly, Government Employees", threat_score: 95, growth_rate: 156, remediation_steps: ["Do not stays on call", "Verify officer name with local branch", "Freeze transaction instantly"] },
  { id: "t2", name: "UPI QR Buyer scam", category: "UPI Fraud", methodology: "Suspect contacts OLX seller, sends QR code stating 'Scan to receive payment'. Citizen scans QR and inputs UPI pin, reversing transaction flow.", target_audience: "Online Retailers, Peer-to-Peer Sellers", threat_score: 84, growth_rate: 18, remediation_steps: ["Never enter UPI PIN to receive money", "Decline suspicious QR receipts"] },
  { id: "t3", name: "IT Work-from-Home Telegram Task", category: "Job Fraud", methodology: "Citizen invited to Telegram group. Tasked with liking YouTube videos for initial payment. Later asked to transfer deposit cash to unlock high-yield commission balances.", target_audience: "Unemployed Youth, Students", threat_score: 89, growth_rate: 34, remediation_steps: ["Refuse deposit task plans", "Verify coordinator entities"] },
];

const ThreatLibrary = () => {
  const [search, setSearch] = useState("");
  const { data: library, isLoading, refetch } = useThreatLibrary();

  const list = library ?? STATIC_LIBRARY;
  const filtered = list.filter(item => !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <DashboardLayout
      title="Threat Library"
      breadcrumbs={[{ label: "AI Center" }, { label: "Threat Library" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-accent-purple" />
            <h1 className="font-heading font-bold text-2xl text-white">Scam Threat Directory</h1>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Filter */}
        <div className="relative">
          <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search scam methods, categories..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white placeholder:text-slate-600 text-sm focus:outline-none" />
        </div>

        {/* Directory grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            [0,1,2,3].map(i => <div key={i} className="h-44 glass-panel rounded-2xl animate-pulse border border-white/5" />)
          ) : filtered.length === 0 ? (
            <div className="md:col-span-2 text-center text-slate-500 text-xs py-12">No threat methodologies found.</div>
          ) : (
            filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-panel rounded-2xl border border-white/5 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="text-white font-bold text-sm leading-snug">{item.name}</p>
                      <span className="text-[10px] text-accent-purple bg-accent-purple/10 border border-accent-purple/20 px-2 py-0.5 rounded-full mt-1 inline-block">
                        {item.category}
                      </span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-red-400 font-heading font-bold text-sm">{item.threat_score}</p>
                      <p className="text-slate-600 text-[9px] uppercase font-semibold">Threat index</p>
                    </div>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed mt-2.5 mb-4 line-clamp-3">
                    {item.methodology}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500">
                  <span className="flex items-center gap-1"><Target size={10} /> Target: {item.target_audience.split(",")[0]}</span>
                  <span className="text-red-400 font-bold">+{item.growth_rate}% wave</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ThreatLibrary;
