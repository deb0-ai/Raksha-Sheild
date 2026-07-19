/**
 * ChainTimeline.tsx
 * Chronological ledger flow detailing evidence chain of custody transfers.
 */
import { motion } from "framer-motion";
import { Link2, ShieldAlert, Key, User, Calendar } from "lucide-react";
import type { CustodyTimelineItem } from "@/services/evidenceVaultService";

const STATIC_TIMELINE: CustodyTimelineItem[] = [
  { id: "1", event: "Evidence File Uploaded", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), officer_name: "Inspector Rajesh Sharma", role: "Investigating Officer" },
  { id: "2", event: "SHA-256 integrity hash generated & checked", timestamp: new Date(Date.now() - 3600000).toISOString(), officer_name: "AI Forensic Agent", role: "Automated Verification" },
  { id: "3", event: "File locked & signed using officer credentials", timestamp: new Date().toISOString(), officer_name: "Inspector Rajesh Sharma", role: "Investigating Officer" },
];

interface ChainTimelineProps {
  caseId: string;
  fileId: string;
}

export const ChainTimeline = ({ caseId, fileId }: ChainTimelineProps) => {
  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Link2 size={16} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Chain of Custody Timeline</h3>
      </div>

      <div className="space-y-4 text-xs relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/5">
        {STATIC_TIMELINE.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex gap-4 items-start relative pl-8"
          >
            {/* Dot indicator */}
            <span className="absolute left-[8px] top-1.5 w-2.5 h-2.5 rounded-full bg-accent-cyan border-2 border-[#081120] z-10" />

            <div className="space-y-1">
              <p className="text-white font-bold leading-none">{item.event}</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-500 text-[10px]">
                <span className="flex items-center gap-0.5 font-medium text-slate-400"><User size={10} /> {item.officer_name} ({item.role})</span>
                <span>·</span>
                <span className="flex items-center gap-0.5"><Calendar size={10} /> {new Date(item.timestamp).toLocaleString("en-IN")}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ChainTimeline;
