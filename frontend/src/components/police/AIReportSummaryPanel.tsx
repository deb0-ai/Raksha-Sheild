import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, RefreshCw, ChevronDown, ChevronUp, FileText } from "lucide-react";
import api from "@/lib/api";
import type { Report } from "@/services/policeService";

export const AIReportSummaryPanel = ({ report }: { report: Report }) => {
  const [summary, setSummary] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const fetchSummary = async () => {
    setIsLoading(true);
    setIsOpen(true);
    try {
      const prompt = `As a Police AI Assistant, generate an executive summary for this report.
      Report Title: ${report.title}
      Report Type: ${report.report_type}
      Detail Level: ${report.detail_level}
      
      Provide a concise summary covering:
      - Executive summary
      - Key findings
      - Statistical anomalies (if any can be inferred from the title/type)
      - Actionable recommendations
      
      Keep it structured and professional.`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setSummary(response.data.answer);
    } catch (error) {
      setSummary("Failed to generate AI executive summary. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-4 glass-panel rounded-2xl border border-teal-500/20 bg-teal-500/5 overflow-hidden">
      <div 
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-teal-500/10 transition-colors"
        onClick={() => !summary && !isLoading ? fetchSummary() : setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 p-[1px]">
             <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
               <Bot size={14} className="text-teal-400" />
             </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-xs">Gemini Executive Summary</h4>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {summary && (
            <button 
              onClick={(e) => { e.stopPropagation(); fetchSummary(); }} 
              disabled={isLoading}
              className="text-slate-500 hover:text-teal-400 p-1"
            >
              <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
            </button>
          )}
          {isOpen ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-teal-500/10 overflow-hidden"
          >
            <div className="p-4 text-xs text-slate-300 leading-relaxed bg-black/20">
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-2.5 bg-white/5 rounded animate-pulse w-3/4"></div>
                  <div className="h-2.5 bg-white/5 rounded animate-pulse w-full"></div>
                  <div className="h-2.5 bg-white/5 rounded animate-pulse w-5/6"></div>
                  <div className="flex items-center gap-2 mt-4 text-[10px] text-teal-400 animate-pulse">
                    <FileText size={10} /> Gemini is drafting the summary...
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">
                  {summary.split("\n").map((line, i) => {
                    if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                      return (
                        <p key={i} className="flex items-start ml-2 mt-1">
                          <span className="text-teal-400 mr-2">•</span>
                          <span dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                        </p>
                      )
                    }
                    if (line.trim().startsWith("###") || line.trim().match(/^[A-Z][a-zA-Z\s]+:/)) {
                      return <p key={i} className="font-semibold text-teal-300 mt-3 mb-1.5">{line.replace(/###/g, "")}</p>
                    }
                    return <p key={i} className={line.trim() === "" ? "h-2" : "mb-1.5"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-semibold mt-1 block'>$1</span>")}} />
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
