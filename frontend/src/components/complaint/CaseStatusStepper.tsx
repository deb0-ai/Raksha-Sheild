/**
 * CaseStatusStepper.tsx
 * Horizontal tracking stepper for Citizen / Police cases.
 */
import { motion } from "framer-motion";
import { CheckCircle, Clock, AlertTriangle, FileText, Brain, Shield, User } from "lucide-react";
import type { ComplaintStatus } from "@/services/complaintService";

const STATUS_STEPS: { key: ComplaintStatus; label: string; icon: React.ReactNode }[] = [
  { key: "New", label: "Registered", icon: <FileText size={12} /> },
  { key: "Under Review", label: "Reviewing", icon: <Brain size={12} /> },
  { key: "Under Investigation", label: "Investigation", icon: <Shield size={12} /> },
  { key: "Resolved", label: "Resolved", icon: <CheckCircle size={12} /> },
  { key: "Closed", label: "Closed", icon: <CheckCircle size={12} /> },
];

const STAGE_ORDER = STATUS_STEPS.map(s => s.key);

interface CaseStatusStepperProps {
  status: ComplaintStatus;
}

export const CaseStatusStepper = ({ status }: CaseStatusStepperProps) => {
  const currentIdx = STAGE_ORDER.indexOf(status);

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-5">
      <div className="flex justify-between items-center px-4">
        {STATUS_STEPS.map((step, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;

          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              {/* Stepper node */}
              <div className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs transition-all ${
                  done ? "bg-green-400/20 border-green-400/50 text-green-400" :
                  active ? "bg-accent-cyan/20 border-accent-cyan text-accent-cyan animate-pulse shadow-[0_0_8px_rgba(0,240,255,0.2)]" :
                  "bg-white/3 border-white/10 text-slate-500"
                }`}>
                  {done ? <CheckCircle size={12} /> : step.icon}
                </div>
                <span className={`text-[10px] mt-1.5 font-medium ${
                  active ? "text-accent-cyan" : "text-slate-500"
                }`}>{step.label}</span>
              </div>

              {/* Stepper connector */}
              {i < STATUS_STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 mx-2 -mt-4 transition-all ${
                  done ? "bg-green-400/50" : "bg-white/5"
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CaseStatusStepper;
