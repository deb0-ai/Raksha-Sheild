/**
 * SafetyTips.tsx — Citizen Portal
 * AI-curated safety tips, scam alerts, and fraud trend awareness.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lightbulb, AlertTriangle, TrendingUp, BookOpen,
  Tag, RefreshCw, Share2, Bookmark, ChevronDown,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useSafetyTips, useScamAlerts } from "@/hooks/useCitizenData";

// ─── Tip Card ─────────────────────────────────────────────────────────────────
const TipCard = ({
  tip, index,
}: {
  tip: { id: string; title: string; content: string; category: string; tags: string[]; is_ai_generated: boolean };
  index: number;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="glass-panel rounded-2xl border border-white/5 hover:border-accent-cyan/15 transition-all overflow-hidden"
    >
      <div
        className="flex items-start gap-3 p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="p-2.5 rounded-xl bg-yellow-400/10 border border-yellow-400/20 flex-shrink-0 mt-0.5">
          <Lightbulb size={15} className="text-yellow-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue">
              {tip.category}
            </span>
            {tip.is_ai_generated && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-purple/10 border border-accent-purple/20 text-accent-purple">
                ✨ AI Generated
              </span>
            )}
          </div>
          <p className="text-white font-medium text-sm">{tip.title}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); setSaved(!saved); }}
            className={`p-1.5 rounded-lg transition-colors ${saved ? "text-accent-cyan" : "text-slate-600 hover:text-slate-400"}`}
            aria-label="Save tip"
          >
            <Bookmark size={13} fill={saved ? "currentColor" : "none"} />
          </button>
          <motion.div animate={{ rotate: expanded ? 180 : 0 }}>
            <ChevronDown size={15} className="text-slate-600" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-3">
              <p className="text-slate-400 text-sm leading-relaxed">{tip.content}</p>
              {tip.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tip.tags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 text-xs text-slate-600 px-2 py-0.5 bg-white/3 rounded-full">
                      <Tag size={9} /> {tag}
                    </span>
                  ))}
                </div>
              )}
              <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                <Share2 size={11} /> Share this tip
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Alert Card ───────────────────────────────────────────────────────────────
const AlertCard = ({
  alert, index,
}: {
  alert: { id: string; title: string; description: string; severity: string; fraud_type: string; region?: string; reported_count: number; created_at: string };
  index: number;
}) => {
  const severityColors: Record<string, string> = {
    Critical: "text-red-400 bg-red-400/10 border-red-400/20",
    High: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    Low: "text-green-400 bg-green-400/10 border-green-400/20",
  };
  const color = severityColors[alert.severity] ?? severityColors["Low"];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="glass-panel rounded-2xl border border-white/5 p-5"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle size={16} className={color.split(" ")[0]} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${color}`}>
              {alert.severity}
            </span>
            <span className="text-xs text-slate-500">{alert.fraud_type}</span>
            {alert.region && (
              <span className="text-xs text-slate-600">📍 {alert.region}</span>
            )}
          </div>
          <p className="text-white font-medium text-sm mb-1">{alert.title}</p>
          <p className="text-slate-400 text-xs leading-relaxed">{alert.description}</p>
          <p className="text-slate-600 text-xs mt-2">
            {alert.reported_count.toLocaleString()} reports ·{" "}
            {new Date(alert.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// Static fallback data for when API is unavailable
const STATIC_TIPS = [
  { id: "1", title: "Never share OTPs with anyone", content: "One-Time Passwords are confidential. No legitimate entity — banks, police, government — will ever ask for your OTP over a call or message. If someone asks, it's a scam. Hang up immediately.", category: "OTP Safety", tags: ["otp", "banking", "fraud"], is_ai_generated: true },
  { id: "2", title: "Verify before clicking any link", content: "Before clicking any link, hover over it to see the actual URL. Look for HTTPS and check for misspellings in domain names (e.g., 'sbi-bank.com' instead of 'sbi.co.in'). Use tools like VirusTotal to check suspicious links.", category: "Phishing", tags: ["links", "phishing", "verification"], is_ai_generated: true },
  { id: "3", title: "Use strong unique passwords for every account", content: "Use a password manager to generate and store strong, unique passwords for each account. Enable two-factor authentication (2FA) wherever possible, especially for banking and email accounts.", category: "Account Security", tags: ["password", "2fa", "security"], is_ai_generated: false },
  { id: "4", title: "Be skeptical of job offers requiring upfront payment", content: "Legitimate employers never ask you to pay for job placement, training, or equipment upfront. If a job offer asks for money, it is a Job Fraud scam. Verify companies on official government portals.", category: "Job Fraud", tags: ["job", "fraud", "employment"], is_ai_generated: true },
];

const STATIC_ALERTS = [
  { id: "1", title: "Digital Arrest Scam Surge — Jan 2025", description: "Fraudsters are calling citizens posing as CBI/ED/Police officers, claiming their Aadhaar or phone is involved in criminal activity. They demand 'security deposit' via UPI. This is fake — real agencies never arrest via video call.", severity: "Critical", fraud_type: "Impersonation", region: "Pan India", reported_count: 3421, created_at: new Date().toISOString() },
  { id: "2", title: "Fake Income Tax Refund SMS", description: "Messages claiming 'Your IT refund of ₹12,450 is ready. Click to claim' are circulating widely. The link leads to phishing sites that steal banking credentials. The IT department never sends refunds via SMS links.", severity: "High", fraud_type: "Phishing", region: "Delhi, Mumbai", reported_count: 1832, created_at: new Date().toISOString() },
  { id: "3", title: "WhatsApp KBC Lottery Scam", description: "Messages claiming lottery prizes from KBC or Jio are spreading on WhatsApp. They ask victims to share personal details and transfer 'processing fees'. KBC does not send prizes via WhatsApp.", severity: "Medium", fraud_type: "Lottery Scam", region: "Rural India", reported_count: 891, created_at: new Date().toISOString() },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
const SafetyTips = () => {
  const [tab, setTab] = useState<"tips" | "alerts" | "trends">("tips");

  const { data: tips, isLoading: tipsLoading, refetch: refetchTips } = useSafetyTips();
  const { data: alerts, isLoading: alertsLoading, refetch: refetchAlerts } = useScamAlerts();

  const displayTips = tips ?? STATIC_TIPS;
  const displayAlerts = alerts ?? STATIC_ALERTS;

  const TABS = [
    { key: "tips" as const, label: "Safety Tips", icon: <Lightbulb size={14} />, count: displayTips.length },
    { key: "alerts" as const, label: "Scam Alerts", icon: <AlertTriangle size={14} />, count: displayAlerts.length },
    { key: "trends" as const, label: "Fraud Trends", icon: <TrendingUp size={14} /> },
  ];

  const TRENDS = [
    { type: "UPI Scam", change: "+23%", count: "12,834", desc: "QR code frauds targeting small merchants" },
    { type: "Digital Arrest", change: "+156%", count: "3,421", desc: "Video call impersonation of law enforcement" },
    { type: "Investment Fraud", change: "+34%", count: "8,912", desc: "Fake trading apps and crypto platforms" },
    { type: "Romance Scam", change: "+18%", count: "2,341", desc: "Fake dating profiles extracting money" },
    { type: "Phishing", change: "+12%", count: "21,432", desc: "Bank and govt website impersonation" },
  ];

  return (
    <DashboardLayout
      title="Safety Tips & Alerts"
      breadcrumbs={[{ label: "Home" }, { label: "Safety Tips" }]}
    >
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="glass-panel rounded-3xl p-7 border border-white/8 bg-gradient-to-br from-yellow-400/5 to-accent-blue/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-yellow-400/10 border border-yellow-400/20">
                <BookOpen size={22} className="text-yellow-400" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-white text-xl">Cyber Safety Center</h1>
                <p className="text-slate-400 text-xs">AI-curated tips and real-time scam alerts</p>
              </div>
            </div>
            <button
              onClick={() => { refetchTips(); refetchAlerts(); }}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-accent-cyan transition-colors px-3 py-2 rounded-xl border border-white/8 hover:border-accent-cyan/20"
            >
              <RefreshCw size={12} /> Refresh
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-2 p-1 bg-white/3 border border-white/5 rounded-2xl w-fit">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === t.key
                  ? "bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t.icon}
              {t.label}
              {t.count !== undefined && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.key ? "bg-accent-cyan/20 text-accent-cyan" : "bg-white/5 text-slate-600"}`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {/* Tips Tab */}
          {tab === "tips" && (
            <motion.div
              key="tips"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {tipsLoading
                ? [0,1,2,3].map(i => (
                    <div key={i} className="animate-pulse glass-panel rounded-2xl p-5 border border-white/5 h-16" />
                  ))
                : displayTips.map((tip, i) => <TipCard key={tip.id} tip={tip} index={i} />)
              }
            </motion.div>
          )}

          {/* Alerts Tab */}
          {tab === "alerts" && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {alertsLoading
                ? [0,1,2].map(i => (
                    <div key={i} className="animate-pulse glass-panel rounded-2xl p-5 border border-white/5 h-20" />
                  ))
                : displayAlerts.map((alert, i) => <AlertCard key={alert.id} alert={alert} index={i} />)
              }
            </motion.div>
          )}

          {/* Trends Tab */}
          {tab === "trends" && (
            <motion.div
              key="trends"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-panel rounded-2xl border border-white/5 overflow-hidden"
            >
              <div className="hidden sm:grid grid-cols-4 px-5 py-3 border-b border-white/5 bg-white/3 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                <span>Fraud Type</span>
                <span>This Month</span>
                <span>Change</span>
                <span>Description</span>
              </div>
              {TRENDS.map((trend, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex flex-col sm:grid sm:grid-cols-4 gap-1 sm:gap-0 items-start sm:items-center px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors"
                >
                  <span className="text-white text-sm font-medium">{trend.type}</span>
                  <span className="text-accent-cyan font-heading font-bold text-sm">{trend.count}</span>
                  <span className="text-red-400 text-sm font-semibold flex items-center gap-1">
                    <TrendingUp size={12} /> {trend.change}
                  </span>
                  <span className="text-slate-500 text-xs">{trend.desc}</span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
};

export default SafetyTips;
