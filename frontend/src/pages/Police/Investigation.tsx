/**
 * Investigation.tsx — Police Command Center
 * Kanban-style investigation board with 5 columns.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, List, RefreshCw, Search, Plus, Filter } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { InvestigationCard } from "@/components/police/InvestigationCard";
import { usePoliceCases } from "@/hooks/usePoliceData";
import type { CaseStatus } from "@/services/policeService";
import { useNavigate } from "react-router-dom";

const COLUMNS: { key: CaseStatus; label: string; color: string; dot: string; border: string; colBg: string }[] = [
  { key: "Pending", label: "Pending", color: "text-slate-400", dot: "bg-slate-400", border: "border-slate-400/20", colBg: "bg-slate-400/3" },
  { key: "Under Investigation", label: "Investigating", color: "text-yellow-400", dot: "bg-yellow-400", border: "border-yellow-400/20", colBg: "bg-yellow-400/3" },
  { key: "AI Reviewing", label: "AI Reviewing", color: "text-accent-purple", dot: "bg-accent-purple", border: "border-accent-purple/20", colBg: "bg-accent-purple/3" },
  { key: "Evidence Collection", label: "Evidence", color: "text-accent-blue", dot: "bg-accent-blue", border: "border-accent-blue/20", colBg: "bg-accent-blue/3" },
  { key: "Completed", label: "Resolved", color: "text-green-400", dot: "bg-green-400", border: "border-green-400/20", colBg: "bg-green-400/3" },
];

const KanbanColumn = ({
  col, search,
}: {
  col: typeof COLUMNS[number];
  search: string;
}) => {
  const { data, isLoading } = usePoliceCases({ status: col.key, size: 20 });
  const cases = (data?.items ?? []).filter(c =>
    !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.case_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`flex-shrink-0 w-72 rounded-2xl border ${col.border} ${col.colBg} flex flex-col max-h-[calc(100vh-280px)]`}>
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${col.dot} ${col.key === "AI Reviewing" ? "animate-pulse" : ""}`} />
          <span className={`text-xs font-bold ${col.color}`}>{col.label}</span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/8 ${col.color}`}>
          {isLoading ? "…" : data?.total ?? 0}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-white/10">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-white/3 rounded-xl border border-white/5 animate-pulse" />
          ))
        ) : cases.length === 0 ? (
          <div className="text-center py-8 text-slate-600 text-xs">
            {search ? "No matches" : "No cases"}
          </div>
        ) : (
          cases.map((c, i) => (
            <InvestigationCard key={c.id} c={c} index={i} />
          ))
        )}
      </div>
    </div>
  );
};

const Investigation = () => {
  const [search, setSearch] = useState("");

  return (
    <DashboardLayout
      title="Investigation Board"
      breadcrumbs={[{ label: "Command Center" }, { label: "Investigation Board" }]}
    >
      <div className="p-5 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <div>
            <h1 className="font-heading font-bold text-2xl text-white">Investigation Board</h1>
            <p className="text-slate-500 text-sm mt-0.5">Kanban view of all active cases</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search cases…"
                className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30 w-48"
              />
            </div>
          </div>
        </div>

        {/* Kanban */}
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-4 min-w-max pb-4">
            {COLUMNS.map(col => (
              <KanbanColumn key={col.key} col={col} search={search} />
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 pt-4 border-t border-white/5 flex-shrink-0">
          <p className="text-slate-600 text-xs">Drag & drop coming in next update</p>
          <div className="flex items-center gap-4 ml-auto">
            {COLUMNS.map(c => (
              <div key={c.key} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${c.dot}`} />
                <span className="text-slate-600 text-xs">{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Investigation;
