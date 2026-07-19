/**
 * RecentActivity.tsx
 * Timeline list of recent complaints for the citizen dashboard.
 */
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FileText, ArrowRight, Plus } from "lucide-react";
import { ComplaintCard } from "./ComplaintCard";
import type { Complaint } from "@/services/citizenService";

// Skeleton row
const SkeletonRow = () => (
  <div className="animate-pulse glass-panel rounded-2xl p-5 border border-white/5">
    <div className="flex gap-3">
      <div className="w-20 h-3 bg-white/5 rounded" />
      <div className="w-16 h-5 bg-white/5 rounded-full" />
    </div>
    <div className="w-48 h-4 bg-white/5 rounded mt-2" />
    <div className="w-full h-1.5 bg-white/5 rounded-full mt-4" />
  </div>
);

interface RecentActivityProps {
  complaints?: Complaint[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

export const RecentActivity = ({
  complaints, loading, error, onRetry,
}: RecentActivityProps) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-accent-cyan" />
          <h2 className="font-heading font-semibold text-white text-base">Recent Complaints</h2>
          {complaints && (
            <span className="text-xs bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/15 px-2 py-0.5 rounded-full">
              {complaints.length}
            </span>
          )}
        </div>
        <Link
          to="/citizen/complaints/history"
          className="text-xs text-accent-cyan hover:underline flex items-center gap-1"
        >
          View all <ArrowRight size={11} />
        </Link>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="glass-panel rounded-2xl p-8 border border-red-500/15 text-center">
          <p className="text-slate-400 text-sm mb-3">Failed to load complaints</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="text-accent-cyan text-xs hover:underline"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && complaints?.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-panel rounded-2xl p-10 border border-white/5 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-accent-cyan/5 border border-accent-cyan/10 flex items-center justify-center mx-auto mb-4">
            <FileText size={24} className="text-accent-cyan/40" />
          </div>
          <p className="text-slate-400 text-sm mb-1">No complaints yet</p>
          <p className="text-slate-600 text-xs mb-4">
            You haven't filed any complaints. Stay vigilant!
          </p>
          <Link
            to="/citizen/complaints/new"
            className="inline-flex items-center gap-2 text-xs font-medium text-accent-cyan bg-accent-cyan/10 border border-accent-cyan/20 px-4 py-2 rounded-xl hover:bg-accent-cyan/15 transition-colors"
          >
            <Plus size={13} />
            File a Complaint
          </Link>
        </motion.div>
      )}

      {/* List */}
      {!loading && !error && complaints && complaints.length > 0 && (
        <div className="space-y-3">
          {complaints.slice(0, 5).map((c, i) => (
            <ComplaintCard key={c.id} complaint={c} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
