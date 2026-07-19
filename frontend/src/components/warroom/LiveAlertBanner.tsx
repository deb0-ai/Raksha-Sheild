/**
 * LiveAlertBanner.tsx
 * Top marquee alert bar detailing critical incoming cyber breaches.
 * Pulsing borders, flashing texts.
 */
import { motion } from "framer-motion";
import { ShieldAlert, Zap } from "lucide-react";

export const LiveAlertBanner = () => {
  return (
    <div className="bg-red-500/10 border border-red-500/25 p-3 rounded-2xl flex items-center justify-between gap-4 overflow-hidden relative shadow-[0_0_15px_rgba(239,68,68,0.05)]">
      {/* Pulse background */}
      <span className="absolute inset-0 bg-red-500/3 animate-pulse" />

      <div className="flex items-center gap-2.5 relative z-10">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
        <ShieldAlert size={14} className="text-red-400" />
        <p className="text-white text-xs font-semibold">
          CRITICAL BREACH DIRECTORY: Emerging mewat OLX QR Phishing cluster active.
        </p>
      </div>

      <div className="flex items-center gap-1 bg-red-500/15 border border-red-500/20 px-2.5 py-0.5 rounded-full text-red-400 text-[10px] font-bold uppercase tracking-wider relative z-10">
        <Zap size={10} /> Active Threat
      </div>
    </div>
  );
};

export default LiveAlertBanner;
