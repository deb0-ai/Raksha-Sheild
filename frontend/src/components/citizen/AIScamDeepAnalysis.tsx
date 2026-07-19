import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot, RefreshCw } from "lucide-react";
import api from "@/lib/api";
import type { ScamCheckResult } from "@/services/citizenService";

export const AIScamDeepAnalysis = ({ result, text }: { result: ScamCheckResult, text: string }) => {
  const [analysis, setAnalysis] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalysis = async () => {
    setIsLoading(true);
    try {
      const prompt = `The backend scam engine classified this message as a scam with a risk score of ${result.risk_score}/100 and type "${result.scam_type}". 
      Message: "${text}"
      
      Provide a deep analysis explaining:
      - Why it is suspicious
      - Psychological manipulation techniques used
      - Possible scam category
      - Recommended next actions
      - Preventive measures
      Format clearly with bullet points and bold headers.`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setAnalysis(response.data.answer);
    } catch (error) {
      setAnalysis("Failed to fetch Gemini deep analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [text]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
      
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <Bot size={16} className="text-blue-400" />
          <h4 className="font-semibold text-white text-sm">Gemini Deep Analysis</h4>
        </div>
        <button onClick={fetchAnalysis} disabled={isLoading} className="text-slate-500 hover:text-blue-400">
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="relative z-10 text-sm text-slate-300 leading-relaxed">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-3 bg-white/5 rounded animate-pulse w-3/4"></div>
            <div className="h-3 bg-white/5 rounded animate-pulse w-full"></div>
            <div className="h-3 bg-white/5 rounded animate-pulse w-5/6"></div>
            <div className="flex items-center gap-2 mt-3 text-xs text-blue-400 animate-pulse">
              <Bot size={12} /> Gemini is analyzing manipulation techniques...
            </div>
          </div>
        ) : (
          <div className="whitespace-pre-wrap">
            {analysis.split("\n").map((line, i) => {
              if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                return (
                  <p key={i} className="flex items-start ml-2 mt-1">
                    <span className="text-blue-400 mr-2">•</span>
                    <span dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                  </p>
                )
              }
              return <p key={i} className={line.trim() === "" ? "h-2" : "mb-2"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-semibold mt-2 block'>$1</span>")}} />
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
