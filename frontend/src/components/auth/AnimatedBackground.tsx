/**
 * AnimatedBackground.tsx
 * Reusable animated cyber background for all auth pages.
 * Renders a moving grid, radial glows, scanning line, and floating particles.
 */
import { motion } from "framer-motion";

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 3 + 1,
  duration: Math.random() * 8 + 6,
  delay: Math.random() * 4,
}));

interface AnimatedBackgroundProps {
  variant?: "cyan" | "blue" | "purple";
}

const COLORS = {
  cyan: { glow: "rgba(0,240,255,0.06)", grid: "rgba(0,240,255,0.03)", particle: "#00F0FF" },
  blue: { glow: "rgba(0,102,255,0.06)", grid: "rgba(0,102,255,0.03)", particle: "#0066FF" },
  purple: { glow: "rgba(153,51,255,0.06)", grid: "rgba(153,51,255,0.03)", particle: "#9933FF" },
};

export const AnimatedBackground = ({
  variant = "cyan",
}: AnimatedBackgroundProps) => {
  const c = COLORS[variant];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Cyber grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(${c.grid} 1px, transparent 1px),
            linear-gradient(90deg, ${c.grid} 1px, transparent 1px)
          `,
          backgroundSize: "44px 44px",
        }}
      />

      {/* Radial ambient glows */}
      <div
        className="absolute top-1/4 left-1/3 w-[700px] h-[700px] rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${c.glow}, transparent 70%)` }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, rgba(153,51,255,0.04), transparent 70%)` }}
      />

      {/* Scanning line */}
      <motion.div
        className="absolute left-0 right-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${c.particle}55, transparent)`,
        }}
        animate={{ top: ["0%", "100%", "0%"] }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      />

      {/* Corner accent lines */}
      <div className="absolute top-0 left-0 w-24 h-24">
        <div className="absolute top-6 left-0 w-12 h-px" style={{ background: c.particle, opacity: 0.3 }} />
        <div className="absolute top-0 left-6 w-px h-12" style={{ background: c.particle, opacity: 0.3 }} />
      </div>
      <div className="absolute bottom-0 right-0 w-24 h-24">
        <div className="absolute bottom-6 right-0 w-12 h-px" style={{ background: c.particle, opacity: 0.3 }} />
        <div className="absolute bottom-0 right-6 w-px h-12" style={{ background: c.particle, opacity: 0.3 }} />
      </div>

      {/* Floating particles */}
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: c.particle,
            opacity: 0.15,
          }}
          animate={{ y: [0, -30, 0], opacity: [0.15, 0.35, 0.15] }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default AnimatedBackground;
