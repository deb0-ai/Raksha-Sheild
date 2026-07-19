/**
 * RiskAlertCard.tsx
 * Live scam alert widget — shows trending fraud types and active alerts.
 */
import { motion } from "framer-motion";
import { AlertTriangle, TrendingUp, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

const ALERTS = [
  { type: "UPI Scam", region: "Pan India", count: 1284, severity: "critical" as const, change: "+12%" },
  { type: "Digital Arrest", region: "Delhi, Mumbai", count: 432, severity: "high" as const, change: "+34%" },
  { type: "Phishing Email", region: "Bengaluru, Hyderabad", count: 891, severity: "high" as const, change: "+8%" },
  { type: "Lottery Scam", region: "Rural Areas", count: 234, severity: "medium" as const, change: "-5%" },
];

const severityColor = {
  critical: { dot: "bg-red-400", text: "text-red-400", badge: "bg-red-400/10 border-red-400/20 text-red-400" },
  high: { dot: "bg-orange-400", text: "text-orange-400", badge: "bg-orange-400/10 border-orange-400/20 text-orange-400" },
  medium: { dot: "bg-yellow-400", text: "text-yellow-400", badge: "bg-yellow-400/10 border-yellow-400/20 text-yellow-400" },
};

export const RiskAlertCard = () => {
  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
          <AlertTriangle size={15} className="text-red-400" />
          <h3 className="font-heading font-semibold text-white text-sm">Live Threat Alerts</h3>
        </div>
        <Link
          to="/citizen/safety-tips"
          className="text-xs text-accent-cyan hover:underline flex items-center gap-1"
        >
          View all <ExternalLink size={10} />
        </Link>
      </div>

      {/* Alert list */}
      <div className="divide-y divide-white/5">
        {ALERTS.map((alert, i) => {
          const s = severityColor[alert.severity];
          const isRising = alert.change.startsWith("+");
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3 px-5 py-3 hover:bg-white/3 transition-colors"
            >
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.dot}`} />
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-medium">{alert.type}</p>
                <p className="text-slate-600 text-xs truncate">{alert.region}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`text-xs font-bold ${s.text}`}>{alert.count.toLocaleString()}</p>
                <div className={`flex items-center gap-0.5 justify-end text-[10px] ${isRising ? "text-red-400" : "text-green-400"}`}>
                  <TrendingUp size={9} className={isRising ? "" : "rotate-180"} />
                  {alert.change}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer CTA */}
      <div className="px-5 py-3 bg-red-400/3 border-t border-red-400/10">
        <p className="text-xs text-slate-500 text-center">
          🔔 Stay informed —{" "}
          <Link to="/citizen/safety-tips" className="text-accent-cyan hover:underline">
            View safety tips
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RiskAlertCard;
