/**
 * AuditTimeline.tsx
 * Lists user activity and system audit log items.
 */
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Info, Shield, Key, Database, Brain, Clock } from "lucide-react";
import type { AuditLogItem } from "@/services/adminService";

const STATIC_LOGS: AuditLogItem[] = [
  { id: "1", user_name: "Super Admin", user_role: "Super Admin", action: "Assigned Role 'Police' to officer 'DL-4521'", module: "users", ip_address: "10.0.4.12", timestamp: new Date().toISOString(), status: "success" },
  { id: "2", user_name: "Inspector Raj Sharma", user_role: "Police", action: "Accessed Case RS-2024-001234 details", module: "cases", ip_address: "10.0.12.87", timestamp: new Date(Date.now() - 600000).toISOString(), status: "success" },
  { id: "3", user_name: "System Daemon", user_role: "System", action: "Scheduled AI Prediction retrain task trigger", module: "system", ip_address: "127.0.0.1", timestamp: new Date(Date.now() - 1800000).toISOString(), status: "success" },
  { id: "4", user_name: "Unknown User", user_role: "Citizen", action: "Failed login attempt (Invalid credentials)", module: "auth", ip_address: "192.168.1.104", timestamp: new Date(Date.now() - 3600000).toISOString(), status: "failure" },
  { id: "5", user_name: "Gemini AI Engine", user_role: "AI Model", action: "Generated explainability report for case 1", module: "xai", ip_address: "10.0.2.1", timestamp: new Date(Date.now() - 7200000).toISOString(), status: "success" },
];

const moduleIcon = (mod: string) => {
  switch (mod) {
    case "auth": return <Key size={12} className="text-yellow-400" />;
    case "system": return <Database size={12} className="text-accent-blue" />;
    case "xai": return <Brain size={12} className="text-accent-purple" />;
    default: return <Shield size={12} className="text-accent-cyan" />;
  }
};

interface AuditTimelineProps {
  logs?: AuditLogItem[];
}

export const AuditTimeline = ({ logs = STATIC_LOGS }: AuditTimelineProps) => {
  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-white/2">
        <div className="flex items-center gap-2">
          <Clock size={15} className="text-accent-cyan" />
          <h3 className="font-heading font-semibold text-white text-sm">Real-time Audit Trail</h3>
        </div>
      </div>

      <div className="divide-y divide-white/5 max-h-96 overflow-y-auto">
        {logs.map((log, i) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="px-5 py-3.5 flex items-start justify-between gap-3 hover:bg-white/3 transition-colors text-xs"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{moduleIcon(log.module)}</div>
              <div>
                <p className="text-slate-200 font-medium">
                  {log.action}
                </p>
                <div className="flex items-center gap-2 text-slate-500 mt-1">
                  <span className="font-semibold text-accent-cyan">{log.user_name} ({log.user_role})</span>
                  <span>·</span>
                  <span>{log.ip_address}</span>
                </div>
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <span className={`flex items-center gap-1 text-[10px] uppercase font-bold ${log.status === "success" ? "text-green-400" : "text-red-400"}`}>
                {log.status === "success" ? <CheckCircle size={10} /> : <XCircle size={10} />}
                {log.status}
              </span>
              <p className="text-slate-600 text-[10px] mt-1">
                {new Date(log.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AuditTimeline;
