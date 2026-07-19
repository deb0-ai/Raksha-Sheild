/**
 * AIReasoningPanel.tsx
 * Details the cognitive logic of the model in resolving a fraud case.
 * Features confidence gauge, decisions checks, evidence links, and next steps.
 */
import { motion } from "framer-motion";
import { Brain, CheckCircle, HelpCircle, ArrowRight, ShieldAlert } from "lucide-react";
import type { AIReasoningResult } from "@/services/investigationService";

// Static default reasoning result for demo/fallback
const STATIC_REASONING: AIReasoningResult = {
  fraud_classification_reasoning: "The pattern matches the Digital Arrest MO. The caller masqueraded as a Delhi CBI officer, presented a falsified warrant, and created a high-urgency lock session demanding payment via secret bank drops.",
  supporting_evidence_points: [
    "Caller phone number (+91-98765-43210) flagged in 14 similar Extortion cases.",
    "Suspect UPI ID 'cbi-arrest@sbi' links directly to dummy verification accounts.",
    "Voice transcript metadata notes typical government agency impersonation scripts.",
  ],
  identified_evidence_gaps: [
    "Official bank statements detailing the transaction transfers.",
    "Device IP location logs for the suspect's WhatsApp call session.",
  ],
  alternative_possibilities: [
    "Standard Phishing Campaign (12% possibility)",
    "UPI QR buyer fraud (8% possibility)",
  ],
  confidence_percentage: 91,
  recommended_next_step: "Coordinate with Bank Cyber Cell to freeze funds matching UPI handle 'cbi-arrest@sbi' immediately.",
};

interface AIReasoningPanelProps {
  caseId: string;
}

export const AIReasoningPanel = ({ caseId }: AIReasoningPanelProps) => {
  const reasoning = STATIC_REASONING; // Demo fallback

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Brain size={16} className="text-accent-purple" />
        <h3 className="text-white font-heading font-semibold text-xs">AI Reasoning Workspace</h3>
        <span className="text-[10px] bg-accent-purple/10 border border-accent-purple/20 text-accent-purple px-2 py-0.5 rounded-full ml-auto font-bold">
          {reasoning.confidence_percentage}% confidence
        </span>
      </div>

      {/* Decision Summary */}
      <p className="text-slate-300 text-xs leading-relaxed">
        {reasoning.fraud_classification_reasoning}
      </p>

      {/* Supporting Evidence */}
      <div className="space-y-2">
        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Supporting Indicators</p>
        {reasoning.supporting_evidence_points.map((point, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            <CheckCircle size={12} className="text-green-400 mt-0.5 flex-shrink-0" />
            <p className="text-slate-400">{point}</p>
          </div>
        ))}
      </div>

      {/* Recommended Next Step */}
      <div className="p-3 bg-accent-purple/5 border border-accent-purple/20 rounded-xl flex items-start gap-2">
        <ShieldAlert size={14} className="text-accent-purple mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-white font-bold text-[10px] uppercase tracking-wider">Investigative Command</p>
          <p className="text-slate-300 text-xs mt-0.5">{reasoning.recommended_next_step}</p>
        </div>
      </div>
    </div>
  );
};

export default AIReasoningPanel;
