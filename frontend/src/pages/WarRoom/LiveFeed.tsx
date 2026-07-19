/**
 * LiveFeed.tsx — War Room Live Incident Feed
 * Real-time streaming of new complaints, escalations, and alert triggers.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, AlertTriangle, Shield, FileText, TrendingUp, RefreshCw, Clock, Radio } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type FeedItem = {
  id: string;
  type: "NEW_COMPLAINT" | "RISK_ESCALATION" | "AI_ANALYSIS" | "ARREST" | "TREND";
  title: string;
  detail: string;
  ts: string;
  severity: "critical" | "high" | "medium" | "low";
  caseRef?: string;
};

const TYPE_CONFIG = {
  NEW_COMPLAINT: { icon: <FileText size={14} />, color: "text-blue-400", bg: "bg-blue-400/10" },
  RISK_ESCALATION: { icon: <AlertTriangle size={14} />, color: "text-red-400", bg: "bg-red-400/10" },
  AI_ANALYSIS: { icon: <Shield size={14} />, color: "text-purple-400", bg: "bg-purple-400/10" },
  ARREST: { icon: <Shield size={14} />, color: "text-green-400", bg: "bg-green-400/10" },
  TREND: { icon: <TrendingUp size={14} />, color: "text-orange-400", bg: "bg-orange-400/10" },
};

const SEVERITY_COLORS = {
  critical: "border-red-500/30 bg-red-500/3",
  high: "border-orange-500/25 bg-orange-500/3",
  medium: "border-yellow-500/20 bg-yellow-500/2",
  low: "border-white/8",
};

const INITIAL_FEED: FeedItem[] = [
  { id: "1", type: "RISK_ESCALATION", title: "Critical Threat Escalation", detail: "Case RS-2024-001234 risk score jumped from 74 to 94. Immediate intervention required.", ts: new Date(Date.now() - 120000).toISOString(), severity: "critical", caseRef: "RS-2024-001234" },
  { id: "2", type: "AI_ANALYSIS", title: "AI Analysis Complete", detail: "Gemini AI completed graph network analysis. 14 linked UPI accounts identified.", ts: new Date(Date.now() - 300000).toISOString(), severity: "high", caseRef: "RS-2024-001234" },
  { id: "3", type: "NEW_COMPLAINT", title: "New Complaint Registered", detail: "Digital Arrest scam reported. Victim lost ₹4.5 Lakh to fake customs officials.", ts: new Date(Date.now() - 600000).toISOString(), severity: "high", caseRef: "RS-2024-001245" },
  { id: "4", type: "TREND", title: "Surge Detected", detail: "UPI fraud reports up 34% in Delhi NCR this week. Hotspot alert active.", ts: new Date(Date.now() - 1800000).toISOString(), severity: "medium" },
  { id: "5", type: "ARREST", title: "Suspect Apprehended", detail: "Primary suspect in Case RS-2024-001156 taken into custody by Mumbai Cyber Cell.", ts: new Date(Date.now() - 3600000).toISOString(), severity: "low", caseRef: "RS-2024-001156" },
];

const LIVE_EVENT_TEMPLATES: Partial<FeedItem>[] = [
  { type: "NEW_COMPLAINT", title: "New Complaint Received", detail: "OTP fraud complaint registered from Bengaluru. Suspect phone traced.", severity: "medium" },
  { type: "AI_ANALYSIS", title: "AI Pattern Detected", detail: "Gemini identified new phishing domain: secure-bank-kyc.net", severity: "high" },
  { type: "RISK_ESCALATION", title: "Risk Score Updated", detail: "Case RS-2024-001241 escalated to Critical priority by AI engine.", severity: "critical" },
];

const LiveFeed = () => {
  const [feed, setFeed] = useState<FeedItem[]>(INITIAL_FEED);
  const [isPaused, setIsPaused] = useState(false);
  const [counter, setCounter] = useState(0);

  // Simulate live events every 12 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      const template = LIVE_EVENT_TEMPLATES[counter % LIVE_EVENT_TEMPLATES.length];
      const newItem: FeedItem = {
        id: Date.now().toString(),
        type: template.type!,
        title: template.title!,
        detail: template.detail!,
        ts: new Date().toISOString(),
        severity: template.severity!,
        caseRef: `RS-2024-${Math.floor(Math.random() * 9000) + 1000}`,
      };
      setFeed(prev => [newItem, ...prev.slice(0, 19)]);
      setCounter(c => c + 1);
    }, 12000);
    return () => clearInterval(interval);
  }, [isPaused, counter]);

  return (
    <DashboardLayout
      title="Live Feed"
      breadcrumbs={[{ label: "Incident Command" }, { label: "Live Feed" }]}
    >
      <div className="p-5 max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Radio size={20} className="text-red-400" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-400 rounded-full animate-ping" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-2xl text-white">Live Incident Feed</h1>
              <p className="text-slate-500 text-xs">Real-time updates · Auto-refreshing</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl border transition-all ${
                isPaused
                  ? "border-yellow-500/30 text-yellow-400 bg-yellow-500/10"
                  : "border-red-500/30 text-red-400 bg-red-500/5"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isPaused ? "bg-yellow-400" : "bg-red-400 animate-pulse"}`} />
              {isPaused ? "Paused" : "Live"}
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Critical", count: feed.filter(f => f.severity === "critical").length, color: "text-red-400" },
            { label: "High Priority", count: feed.filter(f => f.severity === "high").length, color: "text-orange-400" },
            { label: "Total Events", count: feed.length, color: "text-white" },
          ].map(s => (
            <div key={s.label} className="glass-panel rounded-xl p-3 border border-white/5 text-center">
              <p className={`font-heading font-bold text-xl ${s.color}`}>{s.count}</p>
              <p className="text-slate-600 text-[10px]">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Feed */}
        <div className="space-y-3">
          <AnimatePresence>
            {feed.map((item, i) => {
              const cfg = TYPE_CONFIG[item.type];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: -12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, delay: i === 0 ? 0 : 0 }}
                  className={`glass-panel rounded-2xl border p-4 ${SEVERITY_COLORS[item.severity]}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl ${cfg.bg} ${cfg.color} flex-shrink-0`}>
                      {cfg.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-white font-semibold text-sm">{item.title}</p>
                        {item.severity === "critical" && (
                          <span className="text-[9px] text-red-400 bg-red-400/10 border border-red-400/20 px-1.5 py-0.5 rounded-full flex-shrink-0">
                            CRITICAL
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed">{item.detail}</p>
                      <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-600">
                        <Clock size={9} />
                        <span>{new Date(item.ts).toLocaleTimeString("en-IN", { timeStyle: "medium" })}</span>
                        {item.caseRef && (
                          <>
                            <span>·</span>
                            <code className="text-accent-cyan">{item.caseRef}</code>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LiveFeed;
