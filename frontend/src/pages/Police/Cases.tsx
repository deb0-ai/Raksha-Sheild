/**
 * Cases.tsx — Police Command Center
 * Master case management: filterable, sortable, virtualized table + kanban toggle.
 */
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Search, Filter, SlidersHorizontal, ChevronDown, ChevronUp,
  ArrowUpDown, Eye, UserCheck, Brain, Plus, Download,
  AlertTriangle, LayoutGrid, List, RefreshCw,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePoliceCases } from "@/hooks/usePoliceData";
import type { CaseStatus, CasePriority, PoliceCase } from "@/services/policeService";

// ─── Filter config ────────────────────────────────────────────────────────────
const STATUSES: CaseStatus[] = ["Pending", "Under Investigation", "AI Reviewing", "Evidence Collection", "Completed", "Rejected"];
const PRIORITIES: CasePriority[] = ["Critical", "High", "Medium", "Low"];
const TYPES = ["UPI Fraud", "Phishing", "Digital Arrest", "Job Fraud", "Investment Fraud", "Lottery Scam", "Counterfeit Currency", "OTP Fraud", "Other"];

const priorityOrder: Record<CasePriority, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

const priorityBadge = (p: CasePriority) => ({
  Critical: "text-red-400 bg-red-400/10 border border-red-400/20",
  High: "text-orange-400 bg-orange-400/10 border border-orange-400/20",
  Medium: "text-yellow-400 bg-yellow-400/10 border border-yellow-400/20",
  Low: "text-slate-400 bg-slate-400/10 border border-slate-400/20",
}[p]);

const statusBadge = (s: CaseStatus) => ({
  "Pending": "text-slate-400 bg-slate-400/8 border border-slate-400/15",
  "Under Investigation": "text-yellow-400 bg-yellow-400/8 border border-yellow-400/15",
  "AI Reviewing": "text-accent-purple bg-accent-purple/8 border border-accent-purple/15",
  "Evidence Collection": "text-accent-blue bg-accent-blue/8 border border-accent-blue/15",
  "Completed": "text-green-400 bg-green-400/8 border border-green-400/15",
  "Rejected": "text-red-400 bg-red-400/8 border border-red-400/15",
}[s] ?? "text-slate-400");

// ─── Table Row ────────────────────────────────────────────────────────────────
const CaseRow = ({ c, index, onView }: { c: PoliceCase; index: number; onView: (id: string) => void }) => (
  <motion.tr
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.03 }}
    className="border-b border-white/4 hover:bg-white/3 transition-colors group cursor-pointer"
    onClick={() => onView(c.id)}
  >
    <td className="py-3.5 px-4">
      <code className="text-accent-cyan text-xs font-mono">{c.case_number}</code>
    </td>
    <td className="py-3.5 px-4">
      <p className="text-white text-sm font-medium truncate max-w-xs">{c.title}</p>
      <p className="text-slate-500 text-xs">{c.complaint_type}</p>
    </td>
    <td className="py-3.5 px-4">
      <span className={`text-xs px-2.5 py-1 rounded-full ${priorityBadge(c.priority)}`}>{c.priority}</span>
    </td>
    <td className="py-3.5 px-4">
      <span className={`text-xs px-2.5 py-1 rounded-full ${statusBadge(c.status)}`}>{c.status}</span>
    </td>
    <td className="py-3.5 px-4">
      <div className="flex items-center gap-2">
        <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${c.risk_score >= 80 ? "bg-red-400" : c.risk_score >= 60 ? "bg-orange-400" : "bg-yellow-400"}`}
            style={{ width: `${c.risk_score}%` }}
          />
        </div>
        <span className={`text-xs font-bold ${c.risk_score >= 80 ? "text-red-400" : c.risk_score >= 60 ? "text-orange-400" : "text-yellow-400"}`}>
          {c.risk_score}
        </span>
      </div>
    </td>
    <td className="py-3.5 px-4 text-xs text-slate-400">{c.city}, {c.state}</td>
    <td className="py-3.5 px-4 text-xs text-slate-500">
      {c.assigned_officer_name ?? <span className="text-slate-700 italic">Unassigned</span>}
    </td>
    <td className="py-3.5 px-4 text-xs text-slate-600">
      {new Date(c.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
    </td>
    <td className="py-3.5 px-4">
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1.5 rounded-lg hover:bg-accent-cyan/10 text-slate-500 hover:text-accent-cyan transition-colors" aria-label="View">
          <Eye size={13} />
        </button>
        <button className="p-1.5 rounded-lg hover:bg-accent-blue/10 text-slate-500 hover:text-accent-blue transition-colors" aria-label="Assign">
          <UserCheck size={13} />
        </button>
        <button className="p-1.5 rounded-lg hover:bg-accent-purple/10 text-slate-500 hover:text-accent-purple transition-colors" aria-label="AI">
          <Brain size={13} />
        </button>
      </div>
    </td>
  </motion.tr>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const Cases = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CaseStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<CasePriority | "">("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<keyof PoliceCase>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, refetch } = usePoliceCases({
    page,
    size: 20,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    complaint_type: typeFilter || undefined,
    search: search || undefined,
  });

  const handleSort = (key: keyof PoliceCase) => {
    if (sortBy === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(key); setSortDir("desc"); }
  };

  const SortTh = ({ col, label }: { col: keyof PoliceCase; label: string }) => (
    <th
      className="py-3 px-4 text-left text-xs text-slate-500 font-semibold uppercase tracking-wider cursor-pointer hover:text-accent-cyan transition-colors select-none"
      onClick={() => handleSort(col)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortBy === col
          ? sortDir === "asc" ? <ChevronUp size={10} /> : <ChevronDown size={10} />
          : <ArrowUpDown size={9} className="text-slate-700" />
        }
      </div>
    </th>
  );

  return (
    <DashboardLayout
      title="Case Management"
      breadcrumbs={[{ label: "Command Center" }, { label: "All Cases" }]}
    >
      <div className="p-5 max-w-screen-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading font-bold text-2xl text-white">All Cases</h1>
            <p className="text-slate-500 text-sm mt-0.5">{data?.total ?? 0} total complaints</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm transition-all">
              <Download size={14} /> Export
            </button>
            <button
              onClick={() => navigate("/dashboard/police/cases/new")}
              className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-4 py-2.5 rounded-xl text-sm"
            >
              <Plus size={14} /> New Case
            </button>
          </div>
        </div>

        {/* Search + Filters */}
        <div className="glass-panel rounded-2xl p-4 border border-white/5 space-y-3">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by case number, title, type, location..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30 transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters(v => !v)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${showFilters ? "border-accent-cyan/30 text-accent-cyan bg-accent-cyan/5" : "border-white/10 text-slate-400"}`}
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 border-t border-white/5 flex flex-wrap gap-3">
                  {/* Status */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-xs text-slate-600 self-center">Status:</span>
                    {STATUSES.map(s => (
                      <button key={s} onClick={() => { setStatusFilter(statusFilter === s ? "" : s); setPage(1); }}
                        className={`text-xs px-3 py-1 rounded-full border transition-all ${statusFilter === s ? "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan" : "border-white/8 text-slate-500 hover:text-slate-300"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                  {/* Priority */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-xs text-slate-600 self-center">Priority:</span>
                    {PRIORITIES.map(p => (
                      <button key={p} onClick={() => { setPriorityFilter(priorityFilter === p ? "" : p); setPage(1); }}
                        className={`text-xs px-3 py-1 rounded-full border transition-all ${priorityFilter === p ? `${priorityBadge(p)}` : "border-white/8 text-slate-500 hover:text-slate-300"}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {/* Type */}
                  <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-slate-400 text-xs focus:outline-none focus:border-accent-cyan/30">
                    <option value="" className="bg-[#081120]">All Types</option>
                    {TYPES.map(t => <option key={t} value={t} className="bg-[#081120]">{t}</option>)}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Table */}
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/8 bg-white/3">
                <tr>
                  <SortTh col="case_number" label="Case #" />
                  <SortTh col="title" label="Title / Type" />
                  <SortTh col="priority" label="Priority" />
                  <SortTh col="status" label="Status" />
                  <SortTh col="risk_score" label="Risk" />
                  <th className="py-3 px-4 text-left text-xs text-slate-500 font-semibold uppercase tracking-wider">Location</th>
                  <th className="py-3 px-4 text-left text-xs text-slate-500 font-semibold uppercase tracking-wider">Officer</th>
                  <SortTh col="created_at" label="Filed" />
                  <th className="py-3 px-4 text-left text-xs text-slate-500 font-semibold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  [...Array(8)].map((_, i) => (
                    <tr key={i} className="border-b border-white/4">
                      {[...Array(9)].map((_, j) => (
                        <td key={j} className="py-3.5 px-4">
                          <div className="h-4 bg-white/5 rounded animate-pulse" style={{ width: j === 1 ? "80%" : j === 5 ? "60%" : "40%" }} />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : data?.items?.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-slate-500 text-sm">
                      No cases found matching the selected filters
                    </td>
                  </tr>
                ) : data?.items?.map((c, i) => (
                  <CaseRow key={c.id} c={c} index={i} onView={id => navigate(`/dashboard/police/cases/${id}`)} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
              <span className="text-xs text-slate-500">
                Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, data.total)} of {data.total}
              </span>
              <div className="flex items-center gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white text-xs disabled:opacity-40 transition-colors">
                  Previous
                </button>
                {[...Array(Math.min(5, data.pages))].map((_, i) => {
                  const p = Math.max(1, Math.min(page - 2, data.pages - 4)) + i;
                  return (
                    <button key={p} onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs ${page === p ? "bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan" : "border border-white/8 text-slate-500 hover:text-white"}`}>
                      {p}
                    </button>
                  );
                })}
                <button disabled={page === data.pages} onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white text-xs disabled:opacity-40 transition-colors">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Cases;
