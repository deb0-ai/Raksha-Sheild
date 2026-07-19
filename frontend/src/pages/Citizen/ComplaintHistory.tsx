/**
 * ComplaintHistory.tsx — Citizen Portal
 * Paginated, filterable list of all citizen complaints.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Filter, Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";

import DashboardLayout from "@/components/layout/DashboardLayout";
import ComplaintCard from "@/components/citizen/ComplaintCard";
import { useMyComplaints } from "@/hooks/useCitizenData";
import type { ComplaintStatus } from "@/services/citizenService";

const STATUS_FILTERS: { label: string; value: ComplaintStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Under Investigation", value: "Under Investigation" },
  { label: "Resolved", value: "Resolved" },
  { label: "Closed", value: "Closed" },
];

const SkeletonCard = () => (
  <div className="animate-pulse glass-panel rounded-2xl p-5 border border-white/5 space-y-3">
    <div className="flex gap-2">
      <div className="w-24 h-3 bg-white/5 rounded" />
      <div className="w-16 h-5 bg-white/5 rounded-full" />
    </div>
    <div className="w-48 h-4 bg-white/5 rounded" />
    <div className="w-full h-1.5 bg-white/5 rounded-full" />
  </div>
);

const ComplaintHistory = () => {
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "">("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useMyComplaints(
    page,
    statusFilter || undefined
  );

  const filtered = data?.items?.filter(
    (c) =>
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.case_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout
      title="Complaint History"
      breadcrumbs={[{ label: "Home" }, { label: "Complaints" }, { label: "History" }]}
    >
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div>
            <h1 className="font-heading font-bold text-white text-2xl">My Complaints</h1>
            <p className="text-slate-400 text-sm mt-1">
              {data?.total ?? 0} total complaints filed
            </p>
          </div>
          <Link
            to="/citizen/complaints/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-semibold px-5 py-2.5 rounded-xl text-sm hover:scale-105 transition-transform"
          >
            <Plus size={15} />
            New Complaint
          </Link>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by title or case number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Filter size={13} className="text-slate-500 flex-shrink-0" />
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value as ComplaintStatus | ""); setPage(1); }}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all whitespace-nowrap flex-shrink-0 ${
                  statusFilter === f.value
                    ? "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan"
                    : "border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {isLoading && (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {isError && !isLoading && (
          <div className="glass-panel rounded-2xl p-8 border border-red-500/15 text-center">
            <p className="text-slate-400 text-sm mb-3">Failed to load complaints</p>
            <button onClick={() => refetch()} className="text-accent-cyan text-xs hover:underline">
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && filtered?.length === 0 && (
          <div className="glass-panel rounded-2xl p-12 border border-white/5 text-center">
            <p className="text-slate-400 text-sm mb-1">No complaints found</p>
            {search && (
              <p className="text-slate-600 text-xs">Try clearing the search filter</p>
            )}
          </div>
        )}

        {!isLoading && !isError && filtered && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((c, i) => (
              <ComplaintCard key={c.id} complaint={c} index={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-slate-500 text-xs">
              Page {page} of {data.pages}
            </span>
            <button
              disabled={page === data.pages}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ComplaintHistory;
