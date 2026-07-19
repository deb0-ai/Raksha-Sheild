import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, RefreshCw, ChevronDown, ChevronUp, TrendingUp } from "lucide-react";
import api from "@/lib/api";
import type { PredictionResponse } from "@/services/policeService";

export const AIForecastNarrativePanel = ({ predictions }: { predictions: PredictionResponse }) => {
  const [narrative, setNarrative] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNarrative = async () => {
    setIsLoading(true);
    setIsOpen(true);
    try {
      const topThreats = predictions.predictions
        .filter(p => p.risk_level === "Critical" || p.risk_level === "High")
        .slice(0, 4);

      const prompt = `As a National Cyber Crime Intelligence Officer, generate a strategic forecast briefing.
      Overall Risk Index: ${predictions.overall_risk_index}/100
      Model: ${predictions.model_version}
      Top Threats: ${JSON.stringify(topThreats)}
      Emerging Threats: ${JSON.stringify(predictions.emerging_threats)}
      
      Provide a comprehensive briefing covering:
      - Executive Summary of the threat landscape
      - Regional vulnerability analysis
      - Priority intervention targets
      - Resource mobilization strategy
      - Long-term deterrence policy recommendations
      
      Be analytical, strategic, and data-driven.`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setNarrative(response.data.answer);
    } catch (error) {
      setNarrative("Unable to generate strategic forecast narrative at this time.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-3xl border border-purple-500/20 bg-purple-500/5 overflow-hidden">
      <div
        className="flex items-center justify-between p-5 cursor-pointer hover:bg-purple-500/10 transition-colors"
        onClick={() => !narrative && !isLoading ? fetchNarrative() : setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 p-[1.5px]">
            <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
              <Bot size={20} className="text-purple-400" />
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white text-sm">Gemini Strategic Intelligence Briefing</h4>
            <p className="text-xs text-slate-400">AI-generated threat forecast narrative and policy recommendations</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {narrative && (
            <button onClick={(e) => { e.stopPropagation(); fetchNarrative(); }} disabled={isLoading} className="text-slate-500 hover:text-purple-400 p-1">
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            </button>
          )}
          {!isOpen 
            ? <span className="text-xs text-purple-400 border border-purple-500/30 bg-purple-500/10 rounded-lg px-2.5 py-1 flex items-center gap-1.5"><TrendingUp size={12} /> Generate Briefing</span>
            : <ChevronUp size={16} className="text-slate-400" />
          }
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
            <div className="p-6 text-sm text-slate-300 leading-relaxed bg-black/20">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="h-3 bg-white/5 rounded animate-pulse w-3/4"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-full"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-5/6"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-2/3 mt-4"></div>
                  <div className="h-3 bg-white/5 rounded animate-pulse w-full"></div>
                  <div className="flex items-center gap-2 mt-6 text-xs text-purple-400 animate-pulse">
                    <Bot size={12} /> Gemini is generating strategic intelligence briefing...
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">
                  {narrative.split("\n").map((line, i) => {
                    if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                      return (
                        <p key={i} className="flex items-start ml-2 mt-1.5">
                          <span className="text-purple-400 mr-2">•</span>
                          <span className="flex-1" dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                        </p>
                      )
                    }
                    if (line.trim().startsWith("###") || line.trim().match(/^[A-Z][a-zA-Z\s]+:/)) {
                      return <p key={i} className="font-semibold text-purple-300 mt-5 mb-2 border-b border-purple-500/10 pb-1">{line.replace(/###/g, "")}</p>
                    }
                    return <p key={i} className={line.trim() === "" ? "h-3" : "mb-2"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-semibold'>$1</span>")}} />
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
