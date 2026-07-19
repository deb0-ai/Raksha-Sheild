import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot, RefreshCw, AlertTriangle, ShieldAlert, FileText, Map, TrendingUp } from "lucide-react";
import api from "@/lib/api";

export const AIDailyBriefingCard = () => {
  const [briefing, setBriefing] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchBriefing = async () => {
    setIsLoading(true);
    try {
      const response = await api.post("/chatbot/chat", {
        message: "Generate a daily AI briefing summarizing new complaints, high-risk alerts, scam trends, most affected cities, emerging fraud techniques, and investigation priorities based on the latest command center data. Format it concisely with bullet points.",
      });
      setBriefing(response.data.answer);
    } catch (error) {
      setBriefing("Failed to generate AI daily briefing. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBriefing();
  }, []);

  return (
    <div className="glass-panel rounded-2xl border border-accent-cyan/20 bg-accent-cyan/5 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent-cyan/10 blur-3xl rounded-full" />
      
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-cyan to-blue-600 p-[1px]">
             <div className="w-full h-full rounded-full bg-[#0a1526] flex items-center justify-center">
               <Bot size={16} className="text-accent-cyan" />
             </div>
          </div>
          <div>
            <h3 className="font-heading font-bold text-white text-sm">Gemini AI Daily Briefing</h3>
            <p className="text-xs text-slate-400">Executive Summary</p>
          </div>
        </div>
        <button
          onClick={fetchBriefing}
          className="text-slate-500 hover:text-accent-cyan transition-colors p-2"
          disabled={isLoading}
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 relative z-10 min-h-[200px]">
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-4 bg-white/5 rounded animate-pulse w-3/4"></div>
            <div className="h-4 bg-white/5 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-white/5 rounded animate-pulse w-5/6"></div>
            <div className="h-4 bg-white/5 rounded animate-pulse w-2/3 mt-4"></div>
            <div className="flex items-center gap-2 mt-4 text-xs text-accent-cyan animate-pulse">
              <Bot size={12} /> Gemini is analyzing command center data...
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
            {briefing.split("\n").map((line, i) => {
              if (line.trim().startsWith("**") && line.trim().endsWith("**")) {
                 return <p key={i} className="font-semibold text-white mt-3 mb-1">{line.replace(/\*\*/g, "")}</p>
              }
              if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                let icon = <span className="text-accent-cyan mr-2">•</span>;
                if (line.toLowerCase().includes("risk") || line.toLowerCase().includes("alert")) icon = <AlertTriangle size={12} className="text-red-400 inline mr-2" />;
                if (line.toLowerCase().includes("city") || line.toLowerCase().includes("affected")) icon = <Map size={12} className="text-orange-400 inline mr-2" />;
                if (line.toLowerCase().includes("trend")) icon = <TrendingUp size={12} className="text-yellow-400 inline mr-2" />;
                if (line.toLowerCase().includes("complaint")) icon = <FileText size={12} className="text-blue-400 inline mr-2" />;
                if (line.toLowerCase().includes("investigat")) icon = <ShieldAlert size={12} className="text-purple-400 inline mr-2" />;
                
                return (
                  <p key={i} className="flex items-start ml-2 mt-1.5 text-slate-300">
                    <span className="mt-0.5">{icon}</span>
                    <span className="flex-1" dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
                  </p>
                )
              }
              return <p key={i} className={line.trim() === "" ? "h-2" : "mb-2"} dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, "<span class='text-white font-medium'>$1</span>")}} />
            })}
          </div>
        )}
      </div>
    </div>
  );
};
