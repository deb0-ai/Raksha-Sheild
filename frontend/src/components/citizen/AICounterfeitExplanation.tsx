import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import api from "@/lib/api";
import type { CounterfeitScanResult } from "@/services/citizenService";

export const AICounterfeitExplanation = ({ result }: { result: CounterfeitScanResult }) => {
  const [explanation, setExplanation] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const fetchExplanation = async () => {
    setIsLoading(true);
    setIsOpen(true);
    try {
      const prompt = `As a Cyber Crime Banking Expert, explain the results of this banknote counterfeit scan.
      Note: ₹${result.denomination}
      Status: ${result.is_genuine ? "Genuine" : "Likely Counterfeit"}
      Confidence: ${result.confidence}%
      Features Checked: ${JSON.stringify(result.details)}
      
      Provide an explanation covering:
      - Security features examined (what they are and what they mean)
      - Why the note appears ${result.is_genuine ? "genuine" : "counterfeit"} based on the image
      - Recommended actions for the citizen
      - Banking guidance regarding this specific denomination and status`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setExplanation(response.data.answer);
    } catch (error) {
      setExplanation("Failed to generate AI explanation. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-5 glass-panel rounded-2xl border border-yellow-500/20 bg-yellow-500/5 overflow-hidden">
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-yellow-500/10 transition-colors"
        onClick={() => !explanation && !isLoading ? fetchExplanation() : setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 p-[1px]">
             <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
               <Bot size={16} className="text-yellow-500" />
             </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">Gemini Expert Explanation</h4>
            <p className="text-xs text-slate-400">Security features and banking guidance</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {explanation && (
            <button 
              onClick={(e) => { e.stopPropagation(); fetchExplanation(); }} 
              disabled={isLoading}
              className="text-slate-500 hover:text-yellow-500 p-1"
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
            className="border-t border-yellow-500/10 overflow-hidden"
          >
            <div className="p-5 text-sm text-slate-300 leading-relaxed bg-black/20">
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-3 bg-white/5 rounded animate-pulse w-3/4"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-full"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-5/6"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-2/3 mt-4"></div>
                  <div className="flex items-center gap-2 mt-4 text-xs text-yellow-500 animate-pulse">
                    <Bot size={12} /> Gemini is analyzing security features...
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">
                  {explanation.split("\n").map((line, i) => {
                    if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                      return (
                        <p key={i} className="flex items-start ml-2 mt-1">
                          <span className="text-yellow-500 mr-2">•</span>
                          <span dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                        </p>
                      )
                    }
                    if (line.trim().startsWith("###") || line.trim().match(/^[A-Z][a-zA-Z\s]+:/)) {
                      return <p key={i} className="font-semibold text-yellow-400 mt-4 mb-2">{line.replace(/###/g, "")}</p>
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
