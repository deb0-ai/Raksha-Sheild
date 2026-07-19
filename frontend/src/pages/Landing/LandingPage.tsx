import { useRef, useEffect, useState } from "react";
import { motion, useInView, useAnimation, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Shield, Brain, Network, Eye, Banknote, MessageSquare,
  BarChart3, Map, ChevronDown, ChevronRight, ArrowRight,
  Zap, Lock, Globe, Activity, AlertTriangle, CheckCircle,
  Star, Play, Github, ExternalLink, Menu, X, Sun, Moon,
  FileSearch, Users, TrendingUp, Database, Cpu, Layers
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

// ─── Animated Counter Hook ────────────────────────────────────────────────────
function useCounter(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return { count, ref };
}

// ─── Fade Up Animation Variant ────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

// ─── Cyber Grid Background ────────────────────────────────────────────────────
const CyberGrid = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 cyber-grid opacity-60" />
    {/* Radial glow at center */}
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent-cyan/5 rounded-full blur-3xl" />
    <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-accent-blue/5 rounded-full blur-3xl" />
    <div className="absolute bottom-1/3 right-1/4 w-[300px] h-[300px] bg-accent-purple/5 rounded-full blur-3xl" />
    {/* Animated scan line */}
    <motion.div
      className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/30 to-transparent"
      animate={{ top: ["0%", "100%", "0%"] }}
      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
    />
  </div>
);

// ─── Floating Feature Card ────────────────────────────────────────────────────
const FloatingCard = ({
  icon, title, value, color, delay = 0
}: { icon: React.ReactNode; title: string; value: string; color: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.8 }}
    whileHover={{ y: -6, scale: 1.02 }}
    className="glass-panel rounded-2xl p-4 min-w-[160px] cursor-default"
  >
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
      {icon}
    </div>
    <p className="text-slate-400 text-xs mb-1">{title}</p>
    <p className="text-white font-heading font-bold text-lg leading-tight">{value}</p>
    <div className={`mt-2 h-0.5 rounded-full ${color.replace("bg-", "bg-").replace("/10", "/40")}`} style={{ background: "currentColor", opacity: 0.3 }} />
  </motion.div>
);

// ─── Module Feature Card ──────────────────────────────────────────────────────
const ModuleCard = ({
  icon, title, description, gradient, delay = 0
}: { icon: React.ReactNode; title: string; description: string; gradient: string; delay?: number }) => (
  <motion.div
    variants={fadeUp}
    whileHover={{ y: -8, scale: 1.01 }}
    className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-accent-cyan/20 transition-all duration-300 group cursor-default"
  >
    <div className={`w-12 h-12 rounded-2xl ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <h3 className="font-heading font-semibold text-white mb-2 text-base">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    <div className="mt-4 flex items-center gap-1 text-xs text-accent-cyan opacity-0 group-hover:opacity-100 transition-opacity font-medium">
      Learn more <ArrowRight size={12} />
    </div>
  </motion.div>
);

// ─── FAQ Item ─────────────────────────────────────────────────────────────────
const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      className="border border-white/8 rounded-2xl overflow-hidden glass-panel"
      initial={false}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-colors"
      >
        <span className="text-white font-medium text-sm pr-4">{q}</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="px-5 pb-5 text-slate-400 text-sm leading-relaxed border-t border-white/5 pt-4">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Tech Badge ───────────────────────────────────────────────────────────────
const TechBadge = ({ name, category }: { name: string; category: string }) => (
  <motion.div
    variants={fadeUp}
    whileHover={{ scale: 1.05, y: -2 }}
    className="glass-panel rounded-xl px-4 py-3 text-center border border-white/5 hover:border-accent-cyan/20 transition-all cursor-default"
  >
    <p className="text-white font-medium text-sm">{name}</p>
    <p className="text-slate-500 text-xs mt-0.5">{category}</p>
  </motion.div>
);

// ─── Main Landing Page Component ──────────────────────────────────────────────
const LandingPage = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Stats for counter section
  const scamsDetected = useCounter(142857);
  const accuracy = useCounter(97);
  const casesResolved = useCounter(28430);
  const cities = useCounter(512);

  const modules = [
    {
      icon: <Shield size={22} className="text-accent-cyan" />,
      title: "AI Scam Detection",
      description: "Analyzes complaint text using Gemini AI to classify fraud category, calculate risk scores, and identify suspicious patterns with 97%+ accuracy.",
      gradient: "bg-accent-cyan/10 border border-accent-cyan/20",
    },
    {
      icon: <Network size={22} className="text-accent-purple" />,
      title: "Neo4j Fraud Graph",
      description: "Maps criminal networks by connecting suspects, phone numbers, UPI IDs, and bank accounts through an intelligent knowledge graph.",
      gradient: "bg-accent-purple/10 border border-accent-purple/20",
    },
    {
      icon: <Eye size={22} className="text-accent-blue" />,
      title: "Gemini Investigation",
      description: "Autonomous AI investigation engine that generates comprehensive case intelligence reports with legal statutes and evidence summaries.",
      gradient: "bg-accent-blue/10 border border-accent-blue/20",
    },
    {
      icon: <Banknote size={22} className="text-yellow-400" />,
      title: "Counterfeit Detection",
      description: "Computer vision pipeline using OpenCV to verify Indian currency security features — watermarks, metallic threads, and OVI markings.",
      gradient: "bg-yellow-400/10 border border-yellow-400/20",
    },
    {
      icon: <MessageSquare size={22} className="text-green-400" />,
      title: "Citizen AI Assistant",
      description: "Multilingual AI chatbot guiding citizens through fraud prevention, reporting, and emergency response in 10+ Indian languages.",
      gradient: "bg-green-400/10 border border-green-400/20",
    },
    {
      icon: <BarChart3 size={22} className="text-orange-400" />,
      title: "Predictive Analytics",
      description: "Machine learning models forecasting fraud trends, identifying emerging hotspots, and optimizing resource allocation for law enforcement.",
      gradient: "bg-orange-400/10 border border-orange-400/20",
    },
    {
      icon: <Map size={22} className="text-red-400" />,
      title: "Real-time Heatmap",
      description: "Live geographic crime density visualization across India, with drill-down capabilities from state to district to PIN code level.",
      gradient: "bg-red-400/10 border border-red-400/20",
    },
    {
      icon: <Brain size={22} className="text-pink-400" />,
      title: "Explainable AI",
      description: "Full transparency pipeline showing why each AI decision was made — feature weights, confidence scores, and human review recommendations.",
      gradient: "bg-pink-400/10 border border-pink-400/20",
    },
  ];

  const techStack = [
    { name: "React 18", category: "Frontend" },
    { name: "TypeScript", category: "Frontend" },
    { name: "Framer Motion", category: "Animation" },
    { name: "FastAPI", category: "Backend" },
    { name: "PostgreSQL", category: "Database" },
    { name: "Neo4j", category: "Graph DB" },
    { name: "Redis", category: "Cache" },
    { name: "Google Gemini", category: "AI Model" },
    { name: "OpenCV", category: "Vision AI" },
    { name: "scikit-learn", category: "ML" },
    { name: "SQLAlchemy", category: "ORM" },
    { name: "WebSockets", category: "Real-time" },
  ];

  const faqs = [
    {
      q: "How does the AI scam detection work?",
      a: "We use Google Gemini's multimodal capabilities to analyze complaint text, extract suspect identifiers (phone, UPI, bank), classify the fraud category, and compute a risk score from 0–100. The system also cross-references against the Neo4j fraud knowledge graph to detect repeat offenders.",
    },
    {
      q: "Is my complaint data secure?",
      a: "All data is encrypted at rest and in transit. The platform uses JWT-based authentication, role-based access control, and follows OWASP security guidelines. Citizens can only view their own complaints. Police officers and administrators have scoped access based on their role.",
    },
    {
      q: "What languages does the AI chatbot support?",
      a: "The Citizen AI Assistant supports 10+ Indian languages including Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, and Odia — in addition to English. Gemini's multilingual capabilities power real-time translation and intent detection.",
    },
    {
      q: "How does the counterfeit currency detection work?",
      a: "Citizens upload a high-resolution photo of a banknote. Our OpenCV pipeline analyzes 8 security features — UV watermarks, metallic security threads, OVI ink color shift, microprinting, serial number fonts, latent image, intaglio printing, and color spectrum analysis.",
    },
    {
      q: "How accurate is the fraud prediction engine?",
      a: "The predictive analytics engine uses Linear Regression and Time Series models trained on historical complaint patterns. Current accuracy for 30-day trend forecasting stands at 83%. The system retrains automatically every 24 hours on new complaint data.",
    },
  ];

  const howItWorks = [
    { step: "01", title: "Citizen Reports Incident", desc: "File a complaint with incident details, suspect identifiers, and any evidence attachments via web or mobile." },
    { step: "02", title: "AI Triage & Classification", desc: "Multi-agent orchestrator activates — Gemini classifies the scam, risk score is computed, and suspect identifiers are extracted." },
    { step: "03", title: "Graph Intelligence Mapping", desc: "Neo4j maps the complaint to known fraud networks, linking suspect phone/UPI/bank nodes to prior case history." },
    { step: "04", title: "Officer Investigation", desc: "Police officers receive real-time alerts, access AI investigation reports, and can initiate FIR workflows directly from the platform." },
    { step: "05", title: "Resolution & Learning", desc: "Case outcomes feed back into the ML models, improving future detection accuracy and updating the threat intelligence graph." },
  ];

  return (
    <div className="min-h-screen bg-[#081120] text-white overflow-x-hidden">
      
      {/* ── Sticky Navbar ── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#081120]/80 border-b border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-cyan/30 to-accent-blue/30 border border-accent-cyan/20 flex items-center justify-center">
              <Shield size={18} className="text-accent-cyan" />
            </div>
            <div>
              <span className="font-heading font-bold text-white text-sm">Raksha Shield</span>
              <span className="hidden sm:inline text-slate-500 text-xs ml-2">AI Fraud Intelligence</span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            {["Features", "How It Works", "Technology", "FAQ"].map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(/\s/g, "-")}`}
                className="hover:text-accent-cyan transition-colors"
              >
                {link}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/5 border border-white/8 text-slate-400 hover:text-white transition-all hidden sm:flex"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/login")}
              className="hidden sm:flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors px-3 py-2 rounded-xl hover:bg-white/5"
            >
              Sign In
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/register")}
              className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-accent-cyan/20 to-accent-blue/20 hover:from-accent-cyan/30 hover:to-accent-blue/30 border border-accent-cyan/30 text-accent-cyan px-4 py-2 rounded-xl transition-all"
            >
              Get Started <ChevronRight size={14} />
            </motion.button>
            {/* Mobile menu */}
            <button
              className="md:hidden p-2 text-slate-400"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-white/5 bg-[#081120] px-6 py-4 flex flex-col gap-4"
            >
              {["Features", "How It Works", "Technology", "FAQ"].map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replace(/\s/g, "-")}`}
                  className="text-slate-400 hover:text-white text-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link}
                </a>
              ))}
              <button onClick={() => navigate("/login")} className="text-slate-400 text-sm text-left">Sign In</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* ── HERO SECTION ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 px-6">
        <CyberGrid />

        {/* Floating Cards — decorative */}
        <div className="absolute left-8 top-1/4 hidden xl:flex flex-col gap-3">
          <FloatingCard icon={<Shield size={16} className="text-accent-cyan" />} title="Threats Neutralized" value="142,857" color="bg-accent-cyan/10" delay={0.3} />
          <FloatingCard icon={<Activity size={16} className="text-green-400" />} title="Accuracy Rate" value="97.4%" color="bg-green-400/10" delay={0.5} />
        </div>
        <div className="absolute right-8 top-1/3 hidden xl:flex flex-col gap-3">
          <FloatingCard icon={<AlertTriangle size={16} className="text-yellow-400" />} title="Active Alerts" value="1,284" color="bg-yellow-400/10" delay={0.4} />
          <FloatingCard icon={<Users size={16} className="text-accent-purple" />} title="Officers Active" value="3,412" color="bg-accent-purple/10" delay={0.6} />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full px-4 py-2 mb-8"
          >
            <div className="w-2 h-2 bg-accent-cyan rounded-full animate-pulse" />
            <span className="text-accent-cyan text-xs font-semibold font-heading tracking-wider uppercase">
              Smart India Hackathon 2026 — Finalist
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6"
          >
            <span className="text-white">AI Powered</span>
            <br />
            <span className="bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-purple bg-clip-text text-transparent">
              Unified Fraud
            </span>
            <br />
            <span className="text-white">Intelligence</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="text-slate-400 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Protecting Citizens Through Artificial Intelligence, Digital Forensics,
            and Intelligent Cybercrime Investigation. Built for India's Law Enforcement.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(0,240,255,0.3)" }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/register")}
              className="flex items-center gap-3 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-8 py-4 rounded-2xl text-base shadow-glow-cyan transition-all"
            >
              <Shield size={18} />
              Get Started Free
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/login")}
              className="flex items-center gap-3 glass-panel border border-white/10 hover:border-accent-cyan/30 text-white font-heading font-semibold px-8 py-4 rounded-2xl text-base transition-all"
            >
              <Play size={16} />
              View Live Demo
            </motion.button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-12 text-xs text-slate-500"
          >
            {[
              { icon: <Lock size={12} />, label: "Enterprise Security" },
              { icon: <Globe size={12} />, label: "10+ Indian Languages" },
              { icon: <Zap size={12} />, label: "Real-time Analysis" },
              { icon: <CheckCircle size={12} />, label: "97.4% AI Accuracy" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-accent-cyan">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown size={24} className="text-slate-600" />
        </motion.div>
      </section>

      {/* ── STATISTICS SECTION ── */}
      <section className="py-20 px-6 border-y border-white/5 bg-[#060D1A]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { ref: scamsDetected.ref, count: scamsDetected.count, label: "Scams Detected", suffix: "+", color: "text-accent-cyan" },
              { ref: accuracy.ref, count: accuracy.count, label: "AI Accuracy", suffix: "%", color: "text-green-400" },
              { ref: casesResolved.ref, count: casesResolved.count, label: "Cases Resolved", suffix: "+", color: "text-accent-blue" },
              { ref: cities.ref, count: cities.count, label: "Cities Covered", suffix: "+", color: "text-accent-purple" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="text-center"
                ref={stat.ref}
              >
                <p className={`font-heading font-bold text-4xl sm:text-5xl mb-2 ${stat.color}`}>
                  {stat.count.toLocaleString()}{stat.suffix}
                </p>
                <p className="text-slate-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── AI FEATURES / MODULES SECTION ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 bg-accent-blue/10 border border-accent-blue/20 rounded-full px-4 py-2 mb-6">
              <Brain size={14} className="text-accent-blue" />
              <span className="text-accent-blue text-xs font-semibold tracking-wider uppercase">Platform Modules</span>
            </div>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-white mb-4">
              Eight AI-Powered Modules
            </h2>
            <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
              A complete intelligence stack designed to address every stage of cyber fraud detection, investigation, and prevention.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {modules.map((mod, i) => (
              <ModuleCard key={i} {...mod} delay={i * 0.1} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 px-6 bg-[#060D1A]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 bg-accent-purple/10 border border-accent-purple/20 rounded-full px-4 py-2 mb-6">
              <Layers size={14} className="text-accent-purple" />
              <span className="text-accent-purple text-xs font-semibold tracking-wider uppercase">Workflow</span>
            </div>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-4">
              How Raksha Shield Works
            </h2>
            <p className="text-slate-400 text-base max-w-xl mx-auto">
              From citizen complaint to law enforcement action — an automated, intelligent pipeline.
            </p>
          </motion.div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-accent-cyan/40 via-accent-blue/20 to-transparent hidden sm:block" />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-8"
            >
              {howItWorks.map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className="flex gap-6 sm:pl-8 items-start group"
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 border border-accent-cyan/30 flex items-center justify-center font-heading font-bold text-accent-cyan text-sm group-hover:scale-110 transition-transform">
                      {item.step}
                    </div>
                    {/* Connector dot on the vertical line */}
                    <div className="absolute left-[-28px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent-cyan/40 border border-accent-cyan hidden sm:block" />
                  </div>
                  <div className="glass-panel rounded-2xl p-5 flex-1 border border-white/5 hover:border-accent-cyan/20 transition-all">
                    <h3 className="font-heading font-semibold text-white mb-2">{item.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURE OVERVIEW ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 bg-green-400/10 border border-green-400/20 rounded-full px-4 py-2 mb-6">
              <Cpu size={14} className="text-green-400" />
              <span className="text-green-400 text-xs font-semibold tracking-wider uppercase">Architecture</span>
            </div>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-4">
              Production-Grade Architecture
            </h2>
            <p className="text-slate-400 text-base max-w-2xl mx-auto">
              Built with microservice-ready design, horizontal scalability, and enterprise security at every layer.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                icon: <Globe size={24} className="text-accent-cyan" />,
                title: "React Frontend",
                items: ["React 18 + TypeScript", "Framer Motion Animations", "TanStack Query Caching", "WebSocket Real-time"],
                color: "border-accent-cyan/20",
              },
              {
                icon: <Database size={24} className="text-accent-blue" />,
                title: "FastAPI Backend",
                items: ["Multi-Agent Orchestrator", "JWT + RBAC Security", "Redis Rate Limiting", "Async Background Workers"],
                color: "border-accent-blue/20",
              },
              {
                icon: <Network size={24} className="text-accent-purple" />,
                title: "AI & Data Layer",
                items: ["Google Gemini 1.5 Pro", "Neo4j Graph Analytics", "PostgreSQL + SQLAlchemy", "OpenCV Vision AI"],
                color: "border-accent-purple/20",
              },
            ].map((arch, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className={`glass-panel rounded-2xl p-6 border ${arch.color}`}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 rounded-xl bg-white/5">{arch.icon}</div>
                  <h3 className="font-heading font-semibold text-white">{arch.title}</h3>
                </div>
                <ul className="space-y-3">
                  {arch.items.map((item, j) => (
                    <li key={j} className="flex items-center gap-3 text-sm text-slate-400">
                      <CheckCircle size={13} className="text-accent-cyan flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── TECHNOLOGY STACK ── */}
      <section id="technology" className="py-24 px-6 bg-[#060D1A]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-4">Technology Stack</h2>
            <p className="text-slate-400 text-base">Industry-standard tools selected for performance, reliability, and scalability.</p>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3"
          >
            {techStack.map((tech, i) => (
              <TechBadge key={i} {...tech} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── WHY RAKSHA SHIELD ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-4">
              Why Raksha Shield?
            </h2>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {[
              { icon: <Brain size={20} className="text-accent-cyan" />, title: "Multi-Agent AI Orchestration", desc: "10 specialized AI agents coordinate autonomously through an intelligent workflow engine, processing every complaint end-to-end without human bottlenecks." },
              { icon: <Lock size={20} className="text-accent-purple" />, title: "Enterprise-Grade Security", desc: "JWT authentication, RBAC, Redis rate limiting, file upload validation, and OWASP-compliant API design protect every endpoint." },
              { icon: <TrendingUp size={20} className="text-green-400" />, title: "Predictive Intelligence", desc: "Machine learning models forecast fraud hotspots before they peak, enabling proactive resource allocation and prevention campaigns." },
              { icon: <FileSearch size={20} className="text-yellow-400" />, title: "Explainable AI (XAI)", desc: "Every AI decision includes feature weights, confidence scores, alternative classifications, limitations, and human review recommendations — full transparency." },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-accent-cyan/20 transition-all flex gap-4"
              >
                <div className="p-3 rounded-xl bg-white/5 h-fit flex-shrink-0">{item.icon}</div>
                <div>
                  <h3 className="font-heading font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FAQ SECTION ── */}
      <section id="faq" className="py-24 px-6 bg-[#060D1A]">
        <div className="max-w-3xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-4">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-base">Everything you need to know about Raksha Shield.</p>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-3"
          >
            {faqs.map((faq, i) => (
              <motion.div key={i} variants={fadeUp}>
                <FAQItem {...faq} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA SECTION ── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="glass-panel rounded-3xl p-12 border border-accent-cyan/20 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-accent-cyan/5 via-transparent to-accent-purple/5" />
            <div className="relative z-10">
              <Shield size={48} className="text-accent-cyan mx-auto mb-6 opacity-80" />
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-4">
                Ready to Protect Citizens?
              </h2>
              <p className="text-slate-400 text-base mb-8 max-w-xl mx-auto">
                Join law enforcement agencies and citizens across India using AI to combat cyber fraud.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(0,240,255,0.3)" }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/register")}
                  className="flex items-center gap-3 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-8 py-4 rounded-2xl text-base w-full sm:w-auto justify-center"
                >
                  <Shield size={18} />
                  Get Started Free
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/login")}
                  className="flex items-center gap-3 glass-panel border border-white/10 text-white font-heading font-semibold px-8 py-4 rounded-2xl text-base w-full sm:w-auto justify-center hover:border-accent-cyan/30 transition-all"
                >
                  Sign In to Platform
                  <ArrowRight size={16} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/5 py-12 px-6 bg-[#060D1A]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-cyan/30 to-accent-blue/30 border border-accent-cyan/20 flex items-center justify-center">
                  <Shield size={18} className="text-accent-cyan" />
                </div>
                <div>
                  <p className="font-heading font-bold text-white text-sm">Raksha Shield</p>
                  <p className="text-slate-500 text-xs">AI Unified Fraud Intelligence</p>
                </div>
              </div>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                AI-powered cyber fraud intelligence platform protecting Indian citizens through cutting-edge technology.
              </p>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
              {[
                { title: "Platform", links: ["Dashboard", "Complaints", "Fraud Graph", "Analytics"] },
                { title: "AI Modules", links: ["Scam Detection", "Investigation", "Counterfeit CV", "XAI Reports"] },
                { title: "Resources", links: ["API Docs", "Security Policy", "Privacy Policy", "Contact"] },
              ].map((col) => (
                <div key={col.title}>
                  <h4 className="text-white font-semibold text-sm mb-3 font-heading">{col.title}</h4>
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link}>
                        <a href="#" className="text-slate-500 hover:text-accent-cyan text-sm transition-colors">{link}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-slate-600 text-xs">
              © 2026 Raksha Shield. Built for Smart India Hackathon 2026.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Star size={11} className="text-yellow-400" />
              <span>Designed for national-level cybercrime prevention</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
