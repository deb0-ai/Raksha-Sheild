/**
 * KnowledgeBase.tsx — Cyber laws and SOP Search Index
 */
import { useState } from "react";
import { Search, BookOpen, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useKnowledgeBaseQuery } from "@/hooks/useCopilotData";
import type { KBArticle } from "@/services/copilotService";

const STATIC_ARTICLES = [
  { id: "1", title: "IT Act Section 66D (Impersonation)", category: "Cyber Laws", summary: "Punishment for cheating by personation by using computer resource. Imprisonment up to 3 years." },
  { id: "2", title: "Digital Arrest Incident Standard SOP", category: "SOPs", summary: "Formal procedure checklist detailing merchant UPI freezes, VoIP call tracing, and state cyber team allocations." },
  { id: "3", title: "Mule Account KYC verification guidelines", category: "Best Practices", summary: "Cross-checks for validating dummy identity cards, coordinates lookup, and repeat address flags." },
];

const KnowledgeBase = () => {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useKnowledgeBaseQuery(search);

  const list = data ?? STATIC_ARTICLES;

  return (
    <DashboardLayout
      title="Knowledge Directory"
      breadcrumbs={[{ label: "AI Copilot" }, { label: "Knowledge Base" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-accent-cyan" />
          <h1 className="font-heading font-bold text-2xl text-white">Cyber Crime Knowledge Base</h1>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search IT Acts, investigation SOP procedures, or scam directories…"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-600 text-xs focus:outline-none"
          />
        </div>

        {/* Directory */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            [0,1].map(i => <div key={i} className="h-28 bg-white/3 rounded-2xl animate-pulse" />)
          ) : (
            list.map(art => (
              <div key={art.id} className="glass-panel border border-white/5 p-4.5 rounded-2xl space-y-2">
                <span className="text-[9px] uppercase font-bold tracking-widest text-accent-cyan bg-accent-cyan/10 border border-accent-cyan/20 px-2.5 py-0.5 rounded-full inline-block">
                  {art.category}
                </span>
                <h3 className="text-white font-heading font-semibold text-xs leading-snug">{art.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{art.summary}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default KnowledgeBase;
