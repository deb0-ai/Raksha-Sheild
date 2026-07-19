/**
 * Notifications.tsx — Live Smart Notifications Dashboard
 * Lists case assignments, risk modifications, and system alerts.
 */
import { motion } from "framer-motion";
import { Bell, ShieldAlert, FileText, CheckCircle2, UserPlus } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const STATIC_NOTIFICATIONS = [
  { id: "1", type: "CASE_ASSIGNED", title: "New Case Assigned", desc: "You have been assigned to case RS-2024-001245 (Digital Arrest).", time: "2 mins ago", critical: false },
  { id: "2", type: "RISK_INCREASED", title: "Threat Severity Escalated", desc: "Case RS-2024-001230 risk score updated from 74 to 94 (Critical).", time: "15 mins ago", critical: true },
  { id: "3", type: "EVIDENCE_UPLOAD", title: "Evidence Document Uploaded", desc: "Officer uploaded screenshot_chat.png to Case RS-2024-001234.", time: "1 hour ago", critical: false },
];

const Notifications = () => {
  return (
    <DashboardLayout
      title="Alerts Hub"
      breadcrumbs={[{ label: "Incident Command" }, { label: "Notifications" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-accent-cyan" />
          <h1 className="font-heading font-bold text-2xl text-white">Smart Notification Center</h1>
        </div>

        <div className="space-y-3">
          {STATIC_NOTIFICATIONS.map((notif, i) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass-panel border p-4.5 rounded-2xl flex gap-3.5 items-start ${
                notif.critical ? "border-red-400/25 bg-red-400/3 animate-pulse" : "border-white/5"
              }`}
            >
              <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center flex-shrink-0 ${
                notif.critical ? "bg-red-400/10 text-red-400" : "bg-white/3 border border-white/5 text-slate-500"
              }`}>
                {notif.type === "CASE_ASSIGNED" ? <UserPlus size={14} /> :
                 notif.type === "RISK_INCREASED" ? <ShieldAlert size={14} /> : <FileText size={14} />}
              </div>

              <div className="space-y-1 text-xs">
                <p className="text-white font-bold leading-none">{notif.title}</p>
                <p className="text-slate-300 leading-relaxed">{notif.desc}</p>
                <p className="text-slate-500 font-mono text-[10px]">{notif.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
