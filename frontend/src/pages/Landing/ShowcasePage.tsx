/**
 * ShowcasePage.tsx — Raksha Shield
 * Cinematic scroll-driven product showcase.
 * 10 sections, each with a pinned 3D WebGL scene + glassmorphic overlay.
 */
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import NavDots from "./components/NavDots";
import HeroSection from "./sections/HeroSection";
import ScamDetectionSection from "./sections/ScamDetectionSection";
import InvestigationSection from "./sections/InvestigationSection";
import FraudGraphSection from "./sections/FraudGraphSection";
import HeatmapSection from "./sections/HeatmapSection";
import CounterfeitSection from "./sections/CounterfeitSection";
import ChatbotSection from "./sections/ChatbotSection";
import EvidenceSection from "./sections/EvidenceSection";
import AnalyticsSection from "./sections/AnalyticsSection";
import CtaSection from "./sections/CtaSection";

/* ─── Section registry ────────────────────────────────────────────────────── */
const SECTIONS = [
  { id: "hero", label: "Home" },
  { id: "scam-detection", label: "Scam Detection" },
  { id: "investigation", label: "AI Investigation" },
  { id: "fraud-graph", label: "Fraud Graph" },
  { id: "heatmap", label: "Geo Heatmap" },
  { id: "counterfeit", label: "Counterfeit" },
  { id: "chatbot", label: "AI Chatbot" },
  { id: "evidence", label: "Evidence" },
  { id: "analytics", label: "Analytics" },
  { id: "cta", label: "Get Started" },
];

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function ShowcasePage() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  /* Active section tracking */
  useEffect(() => {
    const observers = SECTIONS.map((s, i) => {
      const el = document.getElementById(s.id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(i); },
        { threshold: 0.35, rootMargin: "-10% 0px" }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  /* Navbar scroll state */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="relative text-white overflow-x-hidden"
      style={{ backgroundColor: "#0a0e1a" }}
    >
      {/* ── Background grid ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
        }}
      />

      {/* ── Ambient blobs ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-[0.04] blur-3xl"
          style={{
            background: "radial-gradient(circle, #3B82F6, transparent)",
            top: "10%",
            left: "5%",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-3xl"
          style={{
            background: "radial-gradient(circle, #EF4444, transparent)",
            bottom: "20%",
            right: "5%",
          }}
        />
      </div>

      {/* ── Top navbar ── */}
      <motion.nav
        animate={{
          backgroundColor: scrolled
            ? "rgba(10,14,26,0.85)"
            : "rgba(10,14,26,0)",
          borderColor: scrolled
            ? "rgba(255,255,255,0.08)"
            : "rgba(255,255,255,0)",
        }}
        transition={{ duration: 0.3 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 py-4 border-b backdrop-blur-xl"
      >
        {/* Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-3 group"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-blue-300 border border-blue-500/30"
            style={{
              background: "linear-gradient(135deg,rgba(59,130,246,0.2),rgba(99,102,241,0.1))",
              boxShadow: "0 0 20px rgba(59,130,246,0.25)",
            }}
          >
            RS
          </div>
          <span className="font-extrabold text-white tracking-tight text-sm">
            Raksha Shield
          </span>
        </button>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
          {["Scam Detection", "Investigation", "Fraud Graph", "Heatmap"].map((l) => (
            <button
              key={l}
              onClick={() => {
                const id = l.toLowerCase().replace(/\s+/g, "-");
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hover:text-white transition-colors"
            >
              {l}
            </button>
          ))}
        </div>

        {/* Auth buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="text-sm text-slate-400 hover:text-white transition-colors hidden md:block"
          >
            Sign In
          </button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/register")}
            className="px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all"
            style={{
              background: "linear-gradient(135deg,#3B82F6,#6366f1)",
              boxShadow: "0 0 20px rgba(59,130,246,0.4)",
            }}
          >
            Get Started
          </motion.button>
        </div>
      </motion.nav>

      {/* ── Right-side nav dots ── */}
      <NavDots sections={SECTIONS} activeSection={activeSection} />

      {/* ── Sections ── */}
      <HeroSection />
      <ScamDetectionSection />
      <InvestigationSection />
      <FraudGraphSection />
      <HeatmapSection />
      <CounterfeitSection />
      <ChatbotSection />
      <EvidenceSection />
      <AnalyticsSection />
      <CtaSection />

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-8 text-center">
        <p className="text-slate-600 text-sm">
          © 2024 Raksha Shield · Built for India's cybercrime warriors ·{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-blue-500 hover:text-blue-400 transition-colors"
          >
            Officer Portal
          </button>{" "}
          ·{" "}
          <button
            onClick={() => navigate("/register")}
            className="text-blue-500 hover:text-blue-400 transition-colors"
          >
            Citizen Portal
          </button>
        </p>
      </footer>
    </div>
  );
}
