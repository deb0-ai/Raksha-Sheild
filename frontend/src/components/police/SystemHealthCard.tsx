/**
 * SystemHealthCard.tsx
 * Real-time system health display — API, DB, Neo4j, Gemini, WebSocket.
 */
import { motion } from "framer-motion";
import { Server, Database, Network, Brain, Wifi, RefreshCw } from "lucide-react";
import { useSystemHealth } from "@/hooks/usePoliceData";

type Status = "healthy" | "degraded" | "down";

const STATUS_CONFIG: Record<Status, { dot: string; text: string; label: string }> = {
  healthy: { dot: "bg-green-400", text: "text-green-400", label: "Operational" },
  degraded: { dot: "bg-yellow-400 animate-pulse", text: "text-yellow-400", label: "Degraded" },
  down: { dot: "bg-red-400 animate-ping", text: "text-red-400", label: "Down" },
};

const SERVICES = [
  { key: "api" as const, label: "API Gateway", icon: <Server size={13} /> },
  { key: "database" as const, label: "PostgreSQL", icon: <Database size={13} /> },
  { key: "neo4j" as const, label: "Neo4j Graph", icon: <Network size={13} /> },
  { key: "gemini" as const, label: "Gemini AI", icon: <Brain size={13} /> },
  { key: "websocket" as const, label: "WebSocket", icon: <Wifi size={13} /> },
];

// Default healthy state for when API is loading
const DEFAULT_HEALTH = {
  api: "healthy" as Status,
  database: "healthy" as Status,
  neo4j: "healthy" as Status,
  gemini: "healthy" as Status,
  websocket: "healthy" as Status,
  last_checked: new Date().toISOString(),
};

export const SystemHealthCard = () => {
  const { data: health, isLoading, refetch } = useSystemHealth();
  const h = health ?? DEFAULT_HEALTH;

  const allHealthy = Object.values(h).every(v => v === "healthy" || typeof v !== "string" || v === h.last_checked);
  const hasDown = SERVICES.some(s => h[s.key] === "down");

  return (
    <div className={`glass-panel rounded-2xl border p-4 ${
      hasDown ? "border-red-500/20" :
      !allHealthy ? "border-yellow-400/15" :
      "border-white/5"
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Server size={14} className="text-accent-cyan" />
          <h3 className="font-heading font-semibold text-white text-xs">System Health</h3>
          <div className={`w-2 h-2 rounded-full ${hasDown ? "bg-red-400" : allHealthy ? "bg-green-400" : "bg-yellow-400"} animate-pulse`} />
        </div>
        <button
          onClick={() => refetch()}
          className="text-slate-600 hover:text-accent-cyan transition-colors"
          aria-label="Refresh"
        >
          <RefreshCw size={11} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="space-y-2.5">
        {SERVICES.map((service, i) => {
          const status = h[service.key] as Status;
          const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.healthy;
          return (
            <motion.div
              key={service.key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2 text-slate-500">
                {service.icon}
                <span className="text-xs">{service.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                <span className={`text-[10px] font-semibold ${cfg.text}`}>{cfg.label}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <p className="text-slate-700 text-[10px] mt-3 text-right">
        Checked: {new Date(h.last_checked).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
      </p>
    </div>
  );
};

export default SystemHealthCard;
