/**
 * LiveTicker.tsx
 * Horizontally scrolling live alert ticker — top of Police Command Center.
 * Palantir-style operational awareness banner.
 */
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Radio, AlertTriangle, Zap, TrendingUp } from "lucide-react";
import { useLiveAlerts } from "@/hooks/usePoliceData";

const STATIC_ITEMS = [
  { id: "s1", type: "critical", text: "🔴 CRITICAL: New UPI fraud cluster detected — 34 complaints in last 2h" },
  { id: "s2", type: "high", text: "🟠 HIGH: Repeat offender network identified across Mumbai, Pune" },
  { id: "s3", type: "info", text: "🔵 AI flagged 12 new phishing domains targeting SBI customers" },
  { id: "s4", type: "warning", text: "🟡 Digital Arrest scam surge — +156% in Delhi NCR this week" },
  { id: "s5", type: "info", text: "🟢 4 cases resolved by Investigation Unit Alpha today" },
  { id: "s6", type: "critical", text: "🔴 Counterfeit ₹500 note series circulating in Bengaluru markets" },
  { id: "s7", type: "high", text: "🟠 Gemini AI processing 8 active investigations simultaneously" },
];

const typeIcon = (type: string) => {
  switch (type) {
    case "critical": return <AlertTriangle size={11} className="text-red-400 flex-shrink-0" />;
    case "high": return <Zap size={11} className="text-orange-400 flex-shrink-0" />;
    case "warning": return <TrendingUp size={11} className="text-yellow-400 flex-shrink-0" />;
    default: return <Radio size={11} className="text-accent-cyan flex-shrink-0" />;
  }
};

const LiveTicker = () => {
  const { data: alerts } = useLiveAlerts(10);

  const tickerItems = alerts && alerts.length > 0
    ? alerts.map(a => ({ id: a.id, type: a.severity, text: `${a.title}: ${a.message}` }))
    : STATIC_ITEMS;

  // Duplicate for seamless loop
  const doubled = [...tickerItems, ...tickerItems];

  return (
    <div className="w-full bg-[#040C18] border-b border-white/5 overflow-hidden relative">
      {/* LIVE label */}
      <div className="absolute left-0 top-0 bottom-0 z-20 flex items-center px-4 bg-gradient-to-r from-[#040C18] via-[#040C18] to-transparent pr-8">
        <div className="flex items-center gap-2 bg-red-500 px-3 py-1 rounded">
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
          <span className="text-white text-[10px] font-bold font-heading tracking-widest">LIVE</span>
        </div>
      </div>

      {/* Scrolling content */}
      <div className="flex items-center overflow-hidden h-8 pl-20 pr-6">
        <motion.div
          className="flex items-center gap-8 whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {doubled.map((item, i) => (
            <div key={`${item.id}-${i}`} className="flex items-center gap-2 text-xs text-slate-400">
              {typeIcon(item.type)}
              <span>{item.text}</span>
              <span className="text-slate-700 mx-1">|</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right fade */}
      <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#040C18] to-transparent pointer-events-none" />
    </div>
  );
};

export default LiveTicker;
