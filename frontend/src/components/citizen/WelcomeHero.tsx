/**
 * WelcomeHero.tsx
 * Personalized animated hero section for the Citizen Dashboard.
 */
import { motion } from "framer-motion";
import { Shield, Clock, MapPin, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
};

const getMotivation = () => {
  const messages = [
    "You're helping make India's digital space safer.",
    "Every report brings justice one step closer.",
    "Your vigilance protects your community.",
    "Stay alert. Stay safe. Stay shielded.",
  ];
  return messages[Math.floor(Date.now() / 86400000) % messages.length];
};

interface WelcomeHeroProps {
  safetyScore?: number;
  lastActivity?: string;
}

// Mini scan-line for cyber effect
const ScanLine = () => (
  <motion.div
    className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/20 to-transparent pointer-events-none"
    animate={{ top: ["0%", "100%"] }}
    transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
  />
);

const WelcomeHero = ({ safetyScore = 85, lastActivity }: WelcomeHeroProps) => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "Citizen";

  const scoreColor =
    safetyScore >= 80 ? "text-green-400" :
    safetyScore >= 60 ? "text-yellow-400" :
    "text-red-400";

  const scoreGlow =
    safetyScore >= 80 ? "shadow-[0_0_20px_rgba(52,211,153,0.3)]" :
    safetyScore >= 60 ? "shadow-[0_0_20px_rgba(250,204,21,0.3)]" :
    "shadow-[0_0_20px_rgba(248,113,113,0.3)]";

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1628] via-[#0D1E35] to-[#081120] border border-white/8 p-6 md:p-8">
      {/* Background cyber grid */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,240,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,240,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
        }}
      />
      <ScanLine />

      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-accent-blue/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        {/* Left: Greeting */}
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative flex-shrink-0"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/30 border border-accent-cyan/20 flex items-center justify-center">
              <span className="font-heading font-bold text-2xl text-white">
                {firstName[0].toUpperCase()}
              </span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-[#081120]" />
          </motion.div>

          <div>
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2"
            >
              <p className="text-slate-400 text-sm">{getGreeting()},</p>
              <div className="flex items-center gap-1 bg-accent-cyan/10 border border-accent-cyan/15 rounded-full px-2.5 py-0.5">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-accent-cyan text-xs font-medium">Active</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-heading font-bold text-2xl md:text-3xl text-white mt-0.5"
            >
              {firstName} 👋
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-sm mt-1 flex items-center gap-1.5"
            >
              <Sparkles size={13} className="text-accent-cyan" />
              {getMotivation()}
            </motion.p>
          </div>
        </div>

        {/* Right: Info cards */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-3 flex-wrap"
        >
          {/* Safety Score */}
          <div className={`glass-panel rounded-2xl px-5 py-4 border border-white/8 text-center min-w-[110px] ${scoreGlow}`}>
            <Shield size={18} className={`${scoreColor} mx-auto mb-1`} />
            <p className={`font-heading font-bold text-2xl ${scoreColor}`}>{safetyScore}</p>
            <p className="text-slate-500 text-xs mt-0.5">Safety Score</p>
          </div>

          {/* Metadata */}
          <div className="space-y-2">
            {lastActivity && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock size={12} className="text-slate-600" />
                Last activity: {lastActivity}
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <MapPin size={12} className="text-slate-600" />
              {user?.email}
            </div>
            <div className="flex items-center gap-1.5 bg-green-400/8 border border-green-400/15 rounded-full px-3 py-1">
              <Shield size={11} className="text-green-400" />
              <span className="text-green-400 text-xs font-medium">Account Verified</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default WelcomeHero;
