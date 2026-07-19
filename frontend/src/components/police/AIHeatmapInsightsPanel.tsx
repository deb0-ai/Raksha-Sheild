import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, RefreshCw, X, Map, ShieldAlert, Zap } from "lucide-react";
import api from "@/lib/api";

export const AIHeatmapInsightsPanel = ({ points, onClose }: { points: any[], onClose: () => void }) => {
  const [insights, setInsights] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchInsights = async () => {
    setIsLoading(true);
    try {
      // Get top 5 points for the prompt to save tokens
      const topPoints = [...points].sort((a, b) => b.count - a.count).slice(0, 5);
      
      const prompt = `As a Cyber Crime Intelligence Expert, analyze this regional crime heatmap data.
      Top hotspots: ${JSON.stringify(topPoints)}
      
      Provide a regional intelligence report covering:
      - Why crime is increasing in these specific regions
      - Possible regional patterns or syndicates
      - Predicted future hotspots
      - Patrol & intervention recommendations
      - Resource allocation advice
      
      Use bullet points, keep it actionable and professional.`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setInsights(response.data.answer);
    } catch (error) {
      setInsights("Failed to generate regional intelligence. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-6 right-72 w-[450px] max-h-[60vh] glass-panel rounded-2xl border border-blue-500/20 bg-[#060D1A]/95 backdrop-blur-xl z-[1000] flex flex-col overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />
      
      <div className="flex items-center justify-between p-4 border-b border-white/5 relative z-10 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 p-[1px]">
             <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
               <Bot size={16} className="text-cyan-400" />
             </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">AI Regional Intelligence</h4>
            <p className="text-xs text-slate-400">Heatmap Analysis</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchInsights} disabled={isLoading} className="text-slate-500 hover:text-cyan-400 p-1">
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-1">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 relative z-10 scrollbar-thin">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-3 bg-white/5 rounded animate-pulse w-3/4"></div>
            <div className="h-3 bg-white/5 rounded animate-pulse w-full"></div>
            <div className="h-3 bg-white/5 rounded animate-pulse w-5/6"></div>
            <div className="h-3 bg-white/5 rounded animate-pulse w-2/3 mt-4"></div>
            <div className="flex items-center justify-center py-8">
              <div className="flex flex-col items-center gap-3">
                 <Map size={32} className="text-cyan-400 animate-pulse" />
                 <p className="text-xs text-cyan-400 font-mono">Analyzing regional data...</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
            {insights.split("\n").map((line, i) => {
              if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                let icon = <span className="text-cyan-400 mr-2">•</span>;
                if (line.toLowerCase().includes("patrol") || line.toLowerCase().includes("intervention")) icon = <ShieldAlert size={12} className="text-purple-400 inline mr-2" />;
                if (line.toLowerCase().includes("predict") || line.toLowerCase().includes("hotspot")) icon = <Zap size={12} className="text-yellow-400 inline mr-2" />;
                
                return (
                  <p key={i} className="flex items-start ml-2 mt-1.5">
                    <span className="mt-0.5">{icon}</span>
                    <span className="flex-1" dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                  </p>
                )
              }
              if (line.trim().startsWith("###") || line.trim().match(/^[A-Z][a-zA-Z\s]+:/)) {
                return <p key={i} className="font-semibold text-cyan-300 mt-5 mb-2 border-b border-blue-500/10 pb-1">{line.replace(/###/g, "")}</p>
              }
              return <p key={i} className={line.trim() === "" ? "h-2" : "mb-2"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-semibold'>$1</span>")}} />
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
