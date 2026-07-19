/**
 * LiveScanner.tsx — Live Threat Stream Monitor
 * Dynamic, automated scroll feed of incoming suspicious links, texts, and call logs.
 */
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, ShieldAlert, Cpu, Search, CheckCircle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface ScanStream {
  id: string;
  source: string;
  type: "SMS" | "URL" | "UPI" | "Call";
  content: string;
  risk: number;
  verdict: "Safe" | "Suspicious" | "Fraud";
  timestamp: string;
}

const INITIAL_STREAMS: ScanStream[] = [
  { id: "1", source: "+91-99887-76655", type: "SMS", content: "Congratulations! You have won ₹25,000 cash back. Click link to verify bank detail now.", risk: 91, verdict: "Fraud", timestamp: new Date().toISOString() },
  { id: "2", source: "upi-secure@paytm", type: "UPI", content: "Collect request of ₹5,000 initiated by unknown merchant.", risk: 62, verdict: "Suspicious", timestamp: new Date(Date.now() - 5000).toISOString() },
  { id: "3", source: "sbi-rewards.in", type: "URL", content: "Domain scanner flagged brand name impersonation matching SBI portals.", risk: 87, verdict: "Fraud", timestamp: new Date(Date.now() - 12000).toISOString() },
  { id: "4", source: "+91-88776-65544", type: "Call", content: "Inbound voice transcript: Suspect claiming to represent electric board demanding bill update.", risk: 78, verdict: "Fraud", timestamp: new Date(Date.now() - 25000).toISOString() },
];

const SCAN_TEMPLATES = [
  { source: "+91-77665-54433", type: "SMS" as const, content: "ALERT: Your account block in progress. Call helper desk at +91-77665-54433.", risk: 94, verdict: "Fraud" as const },
  { source: "rewards-gpay.com", type: "URL" as const, content: "Google Pay brand impersonation scam portal link.", risk: 85, verdict: "Fraud" as const },
  { source: "verify-gst@ybl", type: "UPI" as const, content: "UPI collection overlay matching phishing vectors.", risk: 54, verdict: "Suspicious" as const },
  { source: "Citizen Support", type: "Call" as const, content: "Safe support call logged to verified state cyber helpline.", risk: 8, verdict: "Safe" as const },
];

const LiveScanner = () => {
  const [streams, setStreams] = useState<ScanStream[]>(INITIAL_STREAMS);

  useEffect(() => {
    const interval = setInterval(() => {
      const template = SCAN_TEMPLATES[Math.floor(Math.random() * SCAN_TEMPLATES.length)];
      const nextItem: ScanStream = {
        id: String(Date.now()),
        source: template.source,
        type: template.type,
        content: template.content,
        risk: template.risk,
        verdict: template.verdict,
        timestamp: new Date().toISOString(),
      };
      setStreams(s => [nextItem, ...s.slice(0, 8)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <DashboardLayout
      title="Live Threat Scanner"
      breadcrumbs={[{ label: "AI Center" }, { label: "Live Scanner" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-red-400 rounded-full animate-ping" />
            <h1 className="font-heading font-bold text-2xl text-white">Live Threat Stream</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Radio size={12} className="text-red-400 animate-pulse" />
            <span>Scanning real-time network streams</span>
          </div>
        </div>

        {/* Stream log */}
        <div className="space-y-3">
          <AnimatePresence>
            {streams.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass-panel border p-4.5 rounded-2xl flex items-center justify-between gap-4 transition-all ${
                  item.verdict === "Fraud" ? "border-red-400/25 bg-red-500/3" :
                  item.verdict === "Suspicious" ? "border-yellow-400/20 bg-yellow-500/3" :
                  "border-green-400/15"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`p-2 rounded-xl flex-shrink-0 mt-0.5 ${
                    item.verdict === "Fraud" ? "bg-red-400/10 text-red-400" :
                    item.verdict === "Suspicious" ? "bg-yellow-400/10 text-yellow-400" :
                    "bg-green-400/10 text-green-400"
                  }`}>
                    {item.verdict === "Safe" ? <CheckCircle size={15} /> : <ShieldAlert size={15} />}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-white font-mono text-xs font-bold">{item.source}</span>
                      <span className="text-[9px] font-semibold tracking-widest uppercase text-slate-500">
                        {item.type}
                      </span>
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed truncate max-w-lg">
                      {item.content}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className={`font-heading font-bold text-sm ${
                    item.verdict === "Fraud" ? "text-red-400" :
                    item.verdict === "Suspicious" ? "text-yellow-400" :
                    "text-green-400"
                  }`}>
                    {item.risk}% risk
                  </span>
                  <p className="text-slate-600 text-[10px] mt-1">
                    {new Date(item.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LiveScanner;
