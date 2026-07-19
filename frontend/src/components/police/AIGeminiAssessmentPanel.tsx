import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, RefreshCw, AlertTriangle, Shield, ChevronDown, ChevronUp } from "lucide-react";
import api from "@/lib/api";
import type { AIInvestigationResult } from "@/services/policeService";

export const AIGeminiAssessmentPanel = ({ result }: { result: AIInvestigationResult }) => {
  const [assessment, setAssessment] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const fetchAssessment = async () => {
    setIsLoading(true);
    setIsOpen(true);
    try {
      const prompt = `As an AI Investigation Officer, generate a detailed Threat Assessment for case ${result.case_number}.
      Fraud Type: ${result.fraud_type}
      Risk Score: ${result.risk_score}/100
      Summary: ${result.summary}
      Key Entities: ${JSON.stringify(result.key_entities)}
      
      Provide a structured report covering:
      - Threat Assessment
      - Criminal Behaviour Analysis
      - Possible Modus Operandi
      - Evidence Strength
      - Applicable Legal Considerations`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setAssessment(response.data.answer);
    } catch (error) {
      setAssessment("Failed to generate threat assessment.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl border border-purple-500/20 bg-purple-500/5 mt-4 overflow-hidden">
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-purple-500/10 transition-colors"
        onClick={() => !assessment && !isLoading ? fetchAssessment() : setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 p-[1px]">
             <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
               <Bot size={16} className="text-purple-400" />
             </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">Gemini Threat Assessment</h4>
            <p className="text-xs text-slate-400">Deep AI analysis and legal considerations</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {assessment && (
            <button 
              onClick={(e) => { e.stopPropagation(); fetchAssessment(); }} 
              disabled={isLoading}
              className="text-slate-500 hover:text-purple-400 p-1"
            >
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            </button>
          )}
          {isOpen ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-purple-500/10 overflow-hidden"
          >
            <div className="p-5 text-sm text-slate-300 leading-relaxed bg-black/20">
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-3 bg-white/5 rounded animate-pulse w-3/4"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-full"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-5/6"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-2/3 mt-4"></div>
                  <div className="flex items-center gap-2 mt-4 text-xs text-purple-400 animate-pulse">
                    <Bot size={12} /> Gemini is analyzing threat intelligence...
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">
                  {assessment.split("\n").map((line, i) => {
                    if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                      return (
                        <p key={i} className="flex items-start ml-2 mt-1">
                          <span className="text-purple-400 mr-2">•</span>
                          <span dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                        </p>
                      )
                    }
                    if (line.trim().startsWith("###") || line.trim().match(/^[A-Z][a-zA-Z\s]+:/)) {
                      return <p key={i} className="font-semibold text-purple-300 mt-4 mb-2">{line.replace(/###/g, "")}</p>
                    }
                    return <p key={i} className={line.trim() === "" ? "h-2" : "mb-2"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-semibold mt-2 block'>$1</span>")}} />
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
