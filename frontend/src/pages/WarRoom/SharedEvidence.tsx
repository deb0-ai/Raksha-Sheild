/**
 * SharedEvidence.tsx — War Room Shared Evidence Vault
 * Displays shared evidence files, screenshots, and documents across the incident team.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Image, File, Download, Eye, Upload, Search, Link2, Shield, Clock } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type EvidenceItem = {
  id: string;
  name: string;
  type: "image" | "document" | "link" | "log";
  size?: string;
  uploadedBy: string;
  uploadedAt: string;
  caseRef: string;
  tags: string[];
  verified: boolean;
};

const STATIC_EVIDENCE: EvidenceItem[] = [
  {
    id: "1", name: "screenshot_whatsapp_scam.png", type: "image", size: "245 KB",
    uploadedBy: "Inspector Sharma", uploadedAt: new Date(Date.now() - 7200000).toISOString(),
    caseRef: "RS-2024-001234", tags: ["WhatsApp", "Digital Arrest"], verified: true,
  },
  {
    id: "2", name: "victim_bank_statement_jan.pdf", type: "document", size: "1.2 MB",
    uploadedBy: "Inspector Mehta", uploadedAt: new Date(Date.now() - 3600000).toISOString(),
    caseRef: "RS-2024-001234", tags: ["Bank Statement", "Transaction"], verified: true,
  },
  {
    id: "3", name: "suspect_upi_transactions.csv", type: "log", size: "89 KB",
    uploadedBy: "AI Assistant", uploadedAt: new Date(Date.now() - 1800000).toISOString(),
    caseRef: "RS-2024-001234", tags: ["UPI", "Transactions", "AI Generated"], verified: false,
  },
  {
    id: "4", name: "cybercrime.gov.in/complaint/001234", type: "link",
    uploadedBy: "Inspector Sharma", uploadedAt: new Date(Date.now() - 900000).toISOString(),
    caseRef: "RS-2024-001234", tags: ["Official", "Registry"], verified: true,
  },
  {
    id: "5", name: "network_trace_graph_alpha.png", type: "image", size: "512 KB",
    uploadedBy: "AI Assistant", uploadedAt: new Date().toISOString(),
    caseRef: "RS-2024-001198", tags: ["Graph", "Network Analysis", "AI Generated"], verified: false,
  },
];

const TYPE_CONFIG = {
  image: { icon: <Image size={18} />, color: "text-blue-400", bg: "bg-blue-400/10" },
  document: { icon: <FileText size={18} />, color: "text-orange-400", bg: "bg-orange-400/10" },
  link: { icon: <Link2 size={18} />, color: "text-cyan-400", bg: "bg-cyan-400/10" },
  log: { icon: <File size={18} />, color: "text-purple-400", bg: "bg-purple-400/10" },
};

const SharedEvidence = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filtered = STATIC_EVIDENCE.filter(e => {
    if (typeFilter !== "all" && e.type !== typeFilter) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase()) &&
        !e.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  });

  return (
    <DashboardLayout
      title="Shared Evidence"
      breadcrumbs={[{ label: "Incident Command" }, { label: "Shared Evidence Vault" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-accent-cyan" />
            <div>
              <h1 className="font-heading font-bold text-2xl text-white">Evidence Vault</h1>
              <p className="text-slate-500 text-xs">{filtered.length} items shared across the incident team</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan rounded-xl text-xs font-semibold hover:bg-accent-cyan/20 transition-colors">
            <Upload size={13} /> Upload Evidence
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search evidence…"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder:text-slate-600 text-xs focus:outline-none focus:border-accent-cyan/30" />
          </div>
          {["all", "image", "document", "log", "link"].map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`text-xs px-3 py-2 rounded-xl border transition-all capitalize whitespace-nowrap ${
                typeFilter === t ? "border-accent-cyan/30 text-accent-cyan bg-accent-cyan/8" : "border-white/8 text-slate-500 hover:text-slate-300"
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* Evidence grid */}
        <div className="space-y-3">
          {filtered.map((item, i) => {
            const cfg = TYPE_CONFIG[item.type];
            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="glass-panel rounded-2xl border border-white/8 p-4 hover:border-white/15 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl ${cfg.bg} ${cfg.color} flex-shrink-0`}>
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-white font-medium text-sm truncate">{item.name}</p>
                      {item.verified && (
                        <span className="flex items-center gap-1 text-[9px] text-green-400 bg-green-400/10 border border-green-400/20 px-1.5 py-0.5 rounded-full flex-shrink-0">
                          <Shield size={8} /> Verified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-500 flex-wrap">
                      <span>By {item.uploadedBy}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1"><Clock size={9} /> {new Date(item.uploadedAt).toLocaleTimeString("en-IN", { timeStyle: "short" })}</span>
                      <span>·</span>
                      <code className="text-accent-cyan">{item.caseRef}</code>
                      {item.size && <><span>·</span><span>{item.size}</span></>}
                    </div>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {item.tags.map(tag => (
                        <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-slate-500">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-accent-cyan transition-colors">
                      <Eye size={13} />
                    </button>
                    {item.type !== "link" && (
                      <button className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-green-400 transition-colors">
                        <Download size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SharedEvidence;
