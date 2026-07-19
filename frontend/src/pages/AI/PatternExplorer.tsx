/**
 * PatternExplorer.tsx — Attack Pattern Map
 * Details general fraud attack sequences and target vulnerabilities.
 */
import { motion } from "framer-motion";
import { GitBranch, User, Key, Building2, AlertTriangle, ShieldCheck } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const ATTACK_FLOWS = [
  {
    name: "CBI Impersonation Arrest Flow",
    steps: [
      { actor: "Suspect", action: "Initiates video call masquerading in police uniform", icon: <User size={11} /> },
      { actor: "Victim", action: "Displays panic upon being shown fake official warrants", icon: <AlertTriangle size={11} /> },
      { actor: "Suspect", action: "Demands immediate cash verification deposit via code", icon: <Key size={11} /> },
      { actor: "Victim", action: "Transfers funds to suspect designated dummy bank account", icon: <Building2 size={11} /> },
    ],
  },
  {
    name: "UPI QR Reverse Payment Flow",
    steps: [
      { actor: "Suspect", action: "Contacts seller under brand of merchant buyer", icon: <User size={11} /> },
      { actor: "Suspect", action: "Dispatches QR voucher code over WhatsApp", icon: <Key size={11} /> },
      { actor: "Victim", action: "Scans code and inputs secure UPI PIN number", icon: <AlertTriangle size={11} /> },
      { actor: "Victim", action: "Discovers account balance debited rather than credited", icon: <Building2 size={11} /> },
    ],
  },
];

const PatternExplorer = () => {
  return (
    <DashboardLayout
      title="Pattern Explorer"
      breadcrumbs={[{ label: "AI Center" }, { label: "Pattern Explorer" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GitBranch size={16} className="text-accent-purple" />
            <span className="text-accent-purple text-xs font-semibold">Methodology attack maps</span>
          </div>
          <h1 className="font-heading font-bold text-2xl text-white">Scam Attack Flows</h1>
          <p className="text-slate-500 text-sm">Chronological diagrams tracing victim and suspect interaction stages.</p>
        </div>

        <div className="space-y-6">
          {ATTACK_FLOWS.map((flow, i) => (
            <motion.div
              key={flow.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4"
            >
              <h3 className="text-white font-heading font-semibold text-sm">{flow.name}</h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                {flow.steps.map((step, idx) => (
                  <div key={idx} className="relative flex flex-col justify-between p-3.5 bg-white/2 border border-white/5 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between text-slate-500 font-semibold mb-1">
                      <span>{step.actor}</span>
                      <span>{step.icon}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{step.action}</p>
                    {idx < 3 && (
                      <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 text-slate-700 z-10 font-bold">
                        →
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PatternExplorer;
