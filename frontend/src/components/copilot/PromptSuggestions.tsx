/**
 * PromptSuggestions.tsx
 * Lists quick-run prompt queries for investigators or citizens.
 */
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface PromptSuggestionsProps {
  onSelect: (prompt: string) => void;
  mode?: "Citizen" | "Police";
}

const CITIZEN_SUGGESTIONS = [
  "How do I file a WhatsApp blackmail complaint?",
  "Safety steps to check if UPI ID is active scammer drop?",
  "Explain typical credit card verification fraud pattern.",
];

const POLICE_SUGGESTIONS = [
  "/summary Summarize active case metadata details",
  "/report Draft standard executive status FIR report",
  "/similar Search cross-referenced suspect coordinates",
];

export const PromptSuggestions = ({ onSelect, mode = "Police" }: PromptSuggestionsProps) => {
  const suggestions = mode === "Citizen" ? CITIZEN_SUGGESTIONS : POLICE_SUGGESTIONS;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[10px] uppercase tracking-wider">
        <Sparkles size={11} className="text-accent-purple" />
        <span>Suggested AI Prompts</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((p, i) => (
          <button
            key={i}
            onClick={() => onSelect(p)}
            className="text-left text-xs bg-white/3 border border-white/5 hover:border-accent-purple/20 hover:bg-accent-purple/3 px-3 py-2 rounded-xl text-slate-300 hover:text-white transition-all max-w-full truncate"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PromptSuggestions;
