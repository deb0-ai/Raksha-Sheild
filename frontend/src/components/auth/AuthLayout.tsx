/**
 * AuthLayout.tsx
 * Full-page wrapper for all auth screens.
 * Left: animated background + brand panel (md+). Right: form card.
 */
import { Link } from "react-router-dom";
import { Shield, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import AnimatedBackground from "./AnimatedBackground";

interface AuthLayoutProps {
  children: React.ReactNode;
  /** Brand tagline shown in the left panel */
  tagline?: string;
  /** Color theme for the animated background */
  variant?: "cyan" | "blue" | "purple";
  /** If true, shows a "Back to home" link instead of the left panel on mobile */
  showBackLink?: boolean;
}

const STATS = [
  { label: "Scams Detected", value: "142K+" },
  { label: "AI Accuracy", value: "97.4%" },
  { label: "Officers Active", value: "3,400+" },
];

export const AuthLayout = ({
  children,
  tagline = "Protecting Citizens Through Artificial Intelligence and Digital Forensics.",
  variant = "cyan",
  showBackLink = true,
}: AuthLayoutProps) => {
  return (
    <div className="min-h-screen bg-[#081120] flex">
      {/* ── Left Brand Panel (hidden on mobile) ── */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-shrink-0 relative flex-col justify-between p-12 border-r border-white/5">
        <AnimatedBackground variant={variant} />

        {/* Logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent-cyan/30 to-accent-blue/30 border border-accent-cyan/20 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Shield size={20} className="text-accent-cyan" />
            </div>
            <div>
              <p className="font-heading font-bold text-white text-base">Raksha Shield</p>
              <p className="text-slate-500 text-xs">AI Unified Fraud Intelligence</p>
            </div>
          </Link>
        </div>

        {/* Center tagline */}
        <div className="relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-2 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full px-3 py-1.5 mb-4">
              <div className="w-1.5 h-1.5 bg-accent-cyan rounded-full animate-pulse" />
              <span className="text-accent-cyan text-xs font-semibold tracking-wide">
                Smart India Hackathon 2026
              </span>
            </div>
            <h2 className="font-heading font-bold text-white text-2xl xl:text-3xl leading-tight mb-3">
              Intelligence at the Speed of Light
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">{tagline}</p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-3 gap-3"
          >
            {STATS.map((s) => (
              <div
                key={s.label}
                className="glass-panel rounded-xl p-3 border border-white/5 text-center"
              >
                <p className="font-heading font-bold text-accent-cyan text-lg">{s.value}</p>
                <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom attribution */}
        <div className="relative z-10 text-xs text-slate-600">
          <p>Built for national-level cyber fraud prevention</p>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center relative min-h-screen px-4 py-12">
        {/* Mobile logo */}
        <div className="absolute top-6 left-6 flex items-center gap-2 lg:hidden">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent-cyan/30 to-accent-blue/30 border border-accent-cyan/20 flex items-center justify-center">
            <Shield size={15} className="text-accent-cyan" />
          </div>
          <span className="font-heading font-bold text-white text-sm">Raksha Shield</span>
        </div>

        {/* Back to home */}
        {showBackLink && (
          <div className="absolute top-6 right-6">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-xs transition-colors"
            >
              <ArrowLeft size={13} />
              Home
            </Link>
          </div>
        )}

        {/* Form children */}
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
