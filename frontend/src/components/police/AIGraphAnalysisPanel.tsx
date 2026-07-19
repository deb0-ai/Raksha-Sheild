import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, RefreshCw, X, GitBranch, Target, AlertTriangle } from "lucide-react";
import api from "@/lib/api";

export const AIGraphAnalysisPanel = ({ nodes, edges, onClose }: { nodes: any[], edges: any[], onClose: () => void }) => {
  const [analysis, setAnalysis] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchAnalysis = async () => {
    setIsLoading(true);
    try {
      const summaryNodes = nodes.map(n => ({ id: n.id, type: n.data.type, risk: n.data.risk_score }));
      const summaryEdges = edges.map(e => ({ source: e.source, target: e.target, label: e.label }));
      
      const prompt = `As a Cyber Crime Investigation Expert, analyze this fraud network graph with ${nodes.length} nodes and ${edges.length} edges.
      Nodes summary: ${JSON.stringify(summaryNodes)}
      Edges summary: ${JSON.stringify(summaryEdges)}
      
      Explain the following:
      - Criminal network structure
      - Most influential nodes & possible gang leaders
      - Repeat offenders
      - Hidden relationships
      - Suggested investigation path
      
      Keep it structured, analytical, and actionable. Use bullet points and bold text.`;

      const response = await api.post("/chatbot/chat", {
        message: prompt,
      });
      setAnalysis(response.data.answer);
    } catch (error) {
      setAnalysis("Failed to analyze the fraud graph. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="absolute top-16 left-4 bottom-4 w-96 glass-panel rounded-2xl border border-orange-500/20 bg-[#060D1A]/95 backdrop-blur-xl z-20 flex flex-col overflow-hidden shadow-2xl"
    >
      <div className="absolute top-0 left-0 w-32 h-32 bg-orange-500/10 blur-3xl rounded-full" />
      
      <div className="flex items-center justify-between p-4 border-b border-white/5 relative z-10 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 p-[1px]">
             <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
               <Bot size={16} className="text-orange-400" />
             </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">Gemini Graph Analysis</h4>
            <p className="text-xs text-slate-400">Network Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAnalysis} disabled={isLoading} className="text-slate-500 hover:text-orange-400 p-1">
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
            <div className="flex items-center justify-center py-10">
              <div className="flex flex-col items-center gap-3">
                 <GitBranch size={32} className="text-orange-400 animate-pulse" />
                 <p className="text-xs text-orange-400 font-mono">Tracing connections...</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
            {analysis.split("\n").map((line, i) => {
              if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                let icon = <span className="text-orange-400 mr-2">•</span>;
                if (line.toLowerCase().includes("leader") || line.toLowerCase().includes("influential")) icon = <Target size={12} className="text-red-400 inline mr-2" />;
                if (line.toLowerCase().includes("risk") || line.toLowerCase().includes("offender")) icon = <AlertTriangle size={12} className="text-yellow-400 inline mr-2" />;
                
                return (
                  <p key={i} className="flex items-start ml-2 mt-1.5">
                    <span className="mt-0.5">{icon}</span>
                    <span className="flex-1" dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                  </p>
                )
              }
              if (line.trim().startsWith("###") || line.trim().match(/^[A-Z][a-zA-Z\s]+:/)) {
                return <p key={i} className="font-semibold text-orange-300 mt-5 mb-2 border-b border-orange-500/10 pb-1">{line.replace(/###/g, "")}</p>
              }
              return <p key={i} className={line.trim() === "" ? "h-2" : "mb-2"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-semibold'>$1</span>")}} />
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
