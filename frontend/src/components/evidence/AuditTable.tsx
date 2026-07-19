/**
 * AuditTable.tsx
 * Lists chronological system actions (Login, Hash verify, evidence downloads).
 */
import { motion } from "framer-motion";
import { Terminal, Shield } from "lucide-react";
import type { AuditLogItem } from "@/services/evidenceVaultService";

const STATIC_LOGS: AuditLogItem[] = [
  { id: "a1", action: "EVIDENCE_UPLOAD", officer_name: "Rajesh Sharma", timestamp: new Date(Date.now() - 600000).toISOString(), ip_address: "10.0.4.12", details: "Uploaded screenshot file screenshot_chat.png" },
  { id: "a2", action: "HASH_VERIFICATION", officer_name: "AI Scanner", timestamp: new Date(Date.now() - 580000).toISOString(), ip_address: "127.0.0.1", details: "Checked SHA-256 integrity score (Passed)" },
  { id: "a3", action: "REPORT_DOWNLOAD", officer_name: "Rajesh Sharma", timestamp: new Date().toISOString(), ip_address: "10.0.4.12", details: "Downloaded Case closure PDF report draft" },
];

export const AuditTable = () => {
  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Terminal size={15} className="text-accent-cyan" />
          <h3 className="text-white font-heading font-semibold text-xs">Forensic Audit Ledger</h3>
        </div>
        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/8">
          Strict Logs Enabled
        </span>
      </div>

      <div className="space-y-3.5 text-xs">
        {STATIC_LOGS.map((log, i) => (
          <div key={log.id} className="flex justify-between items-start gap-4 border-b border-white/5 pb-2.5 last:border-0 last:pb-0">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] font-bold text-accent-cyan bg-accent-cyan/10 border border-accent-cyan/20 px-2 py-0.5 rounded">
                  {log.action}
                </span>
                <span className="text-slate-500 text-[10px] font-mono">{log.ip_address}</span>
              </div>
              <p className="text-slate-300">{log.details}</p>
              <p className="text-slate-600 text-[9px]">By {log.officer_name} · {new Date(log.timestamp).toLocaleString("en-IN")}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuditTable;
