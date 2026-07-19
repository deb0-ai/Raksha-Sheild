/**
 * Orchestrator.tsx — RAKSHA SHIELD AI Multi-Agent Orchestrator
 * Futuristic Palantir/Gotham-inspired interactive agent pipeline.
 */
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Shield, Brain, Network, Eye, Banknote, MessageSquare,
  BarChart3, Map, CheckCircle2, AlertCircle, Play, RefreshCw,
  Terminal, ChevronRight, ArrowRight, Activity, Zap, Layers,
  Database, UserCheck, ShieldAlert
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import apiClient from "@/services/apiClient";
import { extractErrorMessage } from "@/utils/error";

// ─── Types ────────────────────────────────────────────────────────────────────
interface AgentNode {
  id: string;
  name: string;
  role: string;
  icon: React.ReactNode;
  description: string;
  status: "idle" | "running" | "completed" | "failed";
  output: string;
  color: string;
  glowColor: string;
}

const INITIAL_AGENTS = (): AgentNode[] => [
  {
    id: "complaint",
    name: "Citizen Complaint Portal",
    role: "Ingestion System",
    icon: <Database size={20} />,
    description: "Accepts reports, validates digital signatures, registers audit hash.",
    status: "idle",
    output: "",
    color: "text-blue-400",
    glowColor: "rgba(0, 102, 255, 0.4)",
  },
  {
    id: "scam_detection",
    name: "Scam Detection Agent",
    role: "NLP Classification Model",
    icon: <ShieldAlert size={20} />,
    description: "Classifies scam category, semantic matches against prior fraud patterns.",
    status: "idle",
    output: "",
    color: "text-red-400",
    glowColor: "rgba(255, 51, 102, 0.4)",
  },
  {
    id: "entity_extraction",
    name: "Entity Extraction Agent",
    role: "NER & Regex Engine",
    icon: <Layers size={20} />,
    description: "Identifies suspect bank accounts, phone numbers, UPI IDs, and domain assets.",
    status: "idle",
    output: "",
    color: "text-accent-cyan",
    glowColor: "rgba(0, 240, 255, 0.4)",
  },
  {
    id: "risk_prediction",
    name: "Risk Prediction Agent",
    role: "ML Scoring Pipeline",
    icon: <Activity size={20} />,
    description: "Predicts financial damage probability, calculates network threat score.",
    status: "idle",
    output: "",
    color: "text-orange-400",
    glowColor: "rgba(255, 204, 0, 0.4)",
  },
  {
    id: "gemini_investigation",
    name: "Gemini Investigation Agent",
    role: "Multimodal LLM Reasoner",
    icon: <Brain size={20} />,
    description: "Drafts comprehensive investigation briefs, matches case to Indian Penal Code.",
    status: "idle",
    output: "",
    color: "text-accent-purple",
    glowColor: "rgba(153, 51, 255, 0.4)",
  },
  {
    id: "fraud_graph",
    name: "Fraud Graph Agent",
    role: "Neo4j Sync Engine",
    icon: <Network size={20} />,
    description: "Maps suspect relationships, detects clusters, syncs linkages live.",
    status: "idle",
    output: "",
    color: "text-green-400",
    glowColor: "rgba(51, 204, 51, 0.4)",
  },
  {
    id: "heatmap",
    name: "Heatmap GIS Agent",
    role: "Geo-Spatial Pipeline",
    icon: <Map size={20} />,
    description: "Updates crime grid database, registers hot points, alerts district hubs.",
    status: "idle",
    output: "",
    color: "text-pink-400",
    glowColor: "rgba(255, 51, 153, 0.4)",
  },
  {
    id: "evidence_generator",
    name: "Evidence Generator",
    role: "Report Compiler",
    icon: <Banknote size={20} />,
    description: "Compiles absolute case PDFs, registers IPFS hash, seals metadata.",
    status: "idle",
    output: "",
    color: "text-yellow-400",
    glowColor: "rgba(255, 204, 0, 0.4)",
  },
  {
    id: "police_dashboard",
    name: "Command Center Dispatcher",
    role: "Notification Router",
    icon: <UserCheck size={20} />,
    description: "Dispatches warnings to local officers, initializes FIR template.",
    status: "idle",
    output: "",
    color: "text-blue-300",
    glowColor: "rgba(0, 240, 255, 0.4)",
  },
];

const MOCK_CONSOLE_LOGS: Record<string, string[]> = {
  complaint: [
    "[INGEST] Receiving complaint payload...",
    "[INGEST] Verifying digital certificate and audit envelope...",
    "[INGEST] Payload secured. Audit Hash: 0x8f7a9d3e8b4c2a10",
    "[INGEST] Status: Ingestion registered. Dispatching to Scam Detection Agent."
  ],
  scam_detection: [
    "[CLASSIFY] Running NLP Intent and Similarity models...",
    "[CLASSIFY] Matching text: 'Received call posing as Electricity Board...'",
    "[CLASSIFY] High match with: [Electricity Bill Update Scam] (Similarity: 94.2%)",
    "[CLASSIFY] Fraud Type classified as: Impersonation / Bill Fraud"
  ],
  entity_extraction: [
    "[EXTRACT] Searching text tokens for suspect assets...",
    "[EXTRACT] FOUND Suspect Phone: +91 98765 43210 (Risk: High)",
    "[EXTRACT] FOUND Suspect UPI: elect-pay@ybl (Risk: Critical)",
    "[EXTRACT] FOUND Suspect Bank: SBI A/C 908122312 (Risk: Medium)",
    "[EXTRACT] Dispatching entities for link analysis."
  ],
  risk_prediction: [
    "[SCORING] Running risk estimation modules...",
    "[SCORING] Target Loss: INR 45,000 | Network Threat Score: 78.4",
    "[SCORING] Classification confidence: 97.2%",
    "[SCORING] Decision: Critical Risk Alert triggered."
  ],
  gemini_investigation: [
    "[REASON] Activating Gemini LLM Reasoning Engine...",
    "[REASON] Analyzing incident details and suspect assets...",
    "[REASON] Generating legal context...",
    "[REASON] MATCHED Statutes: IPC Section 419 (Punishment for cheating by personation)",
    "[REASON] MATCHED Statutes: IPC Section 420 (Cheating and dishonestly inducing delivery of property)",
    "[REASON] Brief drafted successfully."
  ],
  fraud_graph: [
    "[GRAPH] Connecting suspect nodes to Neo4j knowledge graph...",
    "[GRAPH] Linked Phone (+91 98765 43210) to 3 other complaints.",
    "[GRAPH] Linked UPI (elect-pay@ybl) to [Fraud Cluster #42]",
    "[GRAPH] Graph database synchronized."
  ],
  heatmap: [
    "[GIS] Analyzing crime geo-coordinates...",
    "[GIS] Hotspot confirmed in Sector 62, Noida.",
    "[GIS] Updating crime density mapping database...",
    "[GIS] Hotspot registered. Dispatching GIS update."
  ],
  evidence_generator: [
    "[EVIDENCE] Generating comprehensive PDF report...",
    "[EVIDENCE] Sealing audit logs, digital signatures, and IPFS hash...",
    "[EVIDENCE] File hash: QmXoR1mD3bLwEa6PzG7H... generated.",
    "[EVIDENCE] Evidence package secured."
  ],
  police_dashboard: [
    "[DISPATCH] Packaging case notification...",
    "[DISPATCH] FIR Template pre-filled with legal brief.",
    "[DISPATCH] Alert dispatched to Noida Sector 58 Police Hub.",
    "[DISPATCH] Platform status updated: CASE DISPATCHED."
  ]
};

const PoliceOrchestrator = () => {
  const [agents, setAgents] = useState<AgentNode[]>(INITIAL_AGENTS());
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [consoleLogs, setConsoleLogs] = useState<string[]>(["[SYSTEM] Multi-Agent Command Center Initialized. Standby..."]);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [complaintId, setComplaintId] = useState<string>("");
  const [isLive, setIsLive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of console logs
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consoleLogs]);

  // Handle Simulated Orchestration
  const startSimulation = () => {
    setIsRunning(true);
    setIsLive(false);
    setErrorMsg(null);
    setAgents(INITIAL_AGENTS().map(a => ({ ...a, status: "idle" })));
    setConsoleLogs(["[SYSTEM] Launching simulated Multi-Agent Orchestration..."]);
    setActiveStep(0);
  };

  useEffect(() => {
    if (!isRunning || isLive || activeStep < 0 || activeStep >= agents.length) {
      if (activeStep >= agents.length) {
        setIsRunning(false);
        setConsoleLogs(prev => [...prev, "[SYSTEM] Orchestration process completed successfully."]);
      }
      return;
    }

    const currentAgent = agents[activeStep];
    
    // Set agent to running
    setAgents(prev => prev.map((a, i) => i === activeStep ? { ...a, status: "running" } : a));
    setConsoleLogs(prev => [...prev, `[SYSTEM] Activating agent: ${currentAgent.name}...`]);

    // Stream logs for this agent
    const logs = MOCK_CONSOLE_LOGS[currentAgent.id] || [];
    let logIndex = 0;

    const logInterval = setInterval(() => {
      if (logIndex < logs.length) {
        setConsoleLogs(prev => [...prev, logs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(logInterval);
        
        // Complete agent
        setAgents(prev => prev.map((a, i) => i === activeStep ? { ...a, status: "completed" } : a));
        setActiveStep(prev => prev + 1);
      }
    }, 800);

    return () => clearInterval(logInterval);
  }, [isRunning, activeStep, isLive]);

  // Handle Live Orchestration
  const triggerLiveOrchestration = async () => {
    if (!complaintId) {
      setErrorMsg("Please enter a valid Complaint ID or choose a Case.");
      return;
    }
    setErrorMsg(null);
    setIsRunning(true);
    setIsLive(true);
    setConsoleLogs([`[SYSTEM] Connecting to live pipeline for complaint ${complaintId}...`]);
    setAgents(INITIAL_AGENTS().map(a => ({ ...a, status: "idle" })));

    try {
      const res = await apiClient.post(`/orchestrator/process/${complaintId}`);
      const runId = res.data.workflow_id;
      setWorkflowId(runId);
      setConsoleLogs(prev => [...prev, `[SYSTEM] Workflow run initialized. Run ID: ${runId}`, `[SYSTEM] Listening to real-time status updates...`]);
      pollWorkflowStatus(runId);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to initialize orchestrator.");
      setErrorMsg(msg);
      setConsoleLogs(prev => [...prev, `[ERROR] ${msg}`]);
      setIsRunning(false);
    }
  };

  const pollWorkflowStatus = (runId: string) => {
    let attempts = 0;
    const interval = setInterval(async () => {
      try {
        attempts++;
        const res = await apiClient.get(`/orchestrator/status/${runId}`);
        const data = res.data;

        // Map backend statuses to agents
        // Backend workflow states: pending, running, completed, failed
        setConsoleLogs(prev => [
          ...prev,
          `[POLL] Fetching state... (${data.status})`
        ]);

        if (data.status === "completed" || data.status === "failed" || attempts > 20) {
          clearInterval(interval);
          setIsRunning(false);
          setAgents(prev => prev.map(a => ({ ...a, status: data.status === "completed" ? "completed" : "failed" })));
          setConsoleLogs(prev => [...prev, `[SYSTEM] Live workflow ended with status: ${data.status.toUpperCase()}`]);
        }
      } catch (err) {
        clearInterval(interval);
        setIsRunning(false);
        setErrorMsg("Polling lost connection to server.");
      }
    }, 2000);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#081120] text-white p-6 relative overflow-hidden">
        {/* Futuristic Grid and Glow Background */}
        <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-accent-cyan/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-accent-purple/5 rounded-full blur-[120px] pointer-events-none" />

        {/* Head Area */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5 mb-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Cpu className="text-accent-cyan animate-pulse" size={24} />
              <h1 className="font-heading font-bold text-2xl text-white tracking-tight">AI Multi-Agent Orchestrator</h1>
            </div>
            <p className="text-slate-400 text-sm">
              Visualize, trigger, and debug the unified national security investigation pipeline.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Input */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Complaint ID:</span>
              <input
                type="text"
                placeholder="Paste Case UUID..."
                value={complaintId}
                onChange={(e) => setComplaintId(e.target.value)}
                className="bg-transparent border-none text-white text-xs font-mono w-40 focus:outline-none focus:ring-0"
              />
            </div>

            <button
              onClick={triggerLiveOrchestration}
              disabled={isRunning}
              className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue hover:from-accent-cyan/90 hover:to-accent-blue/90 text-[#081120] font-heading font-bold px-4 py-2.5 rounded-xl text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-cyan"
            >
              <Zap size={14} />
              Live Run
            </button>

            <button
              onClick={startSimulation}
              disabled={isRunning}
              className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-heading font-semibold px-4 py-2.5 rounded-xl text-xs transition-all disabled:opacity-50"
            >
              <Play size={14} className="text-accent-cyan" />
              Demo Run
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 text-xs max-w-2xl mx-auto z-10 relative">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ── Visual Flow Pipeline ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10 mb-6">
          
          {/* Main Nodes Pipeline Grid */}
          <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/5 relative flex flex-col justify-between overflow-hidden min-h-[500px]">
            <div className="absolute inset-0 bg-[#0c1626]/20 pointer-events-none" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Activity size={12} className="text-accent-cyan animate-pulse" /> Live Pipeline Graph
              </span>
              <div className="flex gap-2">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500" /> Idle
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-accent-cyan">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-ping" /> In Progress
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-green-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" /> Completed
                </div>
              </div>
            </div>

            {/* Glowing lines linking nodes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative py-4">
              {agents.map((agent, index) => {
                const isCurrent = agent.status === "running";
                const isDone = agent.status === "completed";
                const isFail = agent.status === "failed";

                return (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: isCurrent ? 1 : 1.02, y: -2 }}
                    className={`relative p-4 rounded-2xl glass-panel border transition-all duration-300 ${
                      isCurrent
                        ? "border-accent-cyan shadow-glow-cyan bg-accent-cyan/5"
                        : isDone
                        ? "border-green-500/40 bg-green-500/5"
                        : isFail
                        ? "border-red-500/40 bg-red-500/5"
                        : "border-white/5 bg-white/2 hover:border-white/10"
                    }`}
                  >
                    {/* Status Glow Overlay */}
                    {isCurrent && (
                      <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-accent-cyan to-accent-blue opacity-25 blur-sm animate-pulse pointer-events-none" />
                    )}

                    <div className="flex items-start gap-3 relative z-10">
                      <div className={`p-2.5 rounded-xl bg-white/5 border border-white/5 ${agent.color}`}>
                        {agent.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold block mb-0.5">
                          {agent.role}
                        </span>
                        <p className="text-white text-xs font-bold truncate">{agent.name}</p>
                        <p className="text-slate-400 text-[10px] mt-1 leading-normal">{agent.description}</p>
                      </div>
                    </div>

                    {/* Progress Indicator */}
                    <div className="absolute bottom-3 right-3">
                      {isCurrent && (
                        <div className="w-4.5 h-4.5 rounded-full border-2 border-transparent border-t-accent-cyan animate-spin" />
                      )}
                      {isDone && <CheckCircle2 size={15} className="text-green-400" />}
                      {isFail && <AlertCircle size={15} className="text-red-400" />}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Console / Log Terminal */}
          <div className="lg:col-span-1 glass-panel rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-[500px]">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal size={14} className="text-accent-cyan" /> Core Engine Logs
                </span>
                <span className="text-[10px] font-mono text-slate-500">v1.0.0</span>
              </div>
            </div>

            {/* Terminal Screen */}
            <div className="flex-1 bg-black/40 rounded-2xl border border-white/5 p-4 font-mono text-[10px] leading-relaxed text-slate-300 overflow-y-auto max-h-[360px] space-y-1">
              <AnimatePresence>
                {consoleLogs.map((log, index) => {
                  let colorClass = "text-slate-400";
                  if (log.startsWith("[SYSTEM]")) colorClass = "text-accent-cyan font-bold";
                  if (log.startsWith("[ERROR]")) colorClass = "text-red-400 font-bold";
                  if (log.startsWith("[POLL]")) colorClass = "text-accent-purple";
                  if (log.includes("SBI") || log.includes("Phone") || log.includes("UPI")) colorClass = "text-green-300";

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`whitespace-pre-wrap ${colorClass}`}
                    >
                      {log}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              <div ref={consoleEndRef} />
            </div>

            <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-white/5">
              <span>Status: {isRunning ? "Active Process Running" : "Standby"}</span>
              <button
                onClick={() => setConsoleLogs(["[SYSTEM] Console cleared. Standby..."])}
                className="hover:text-accent-cyan transition-colors"
              >
                Clear Output
              </button>
            </div>
          </div>
        </div>

        {/* ── Explanatory Multi-Agent Pipeline Map ── */}
        <div className="glass-panel rounded-3xl p-6 border border-white/5 relative z-10">
          <h3 className="font-heading font-bold text-sm text-white mb-4 uppercase tracking-wider flex items-center gap-2">
            <Layers size={16} className="text-accent-purple" /> Agent Interaction Pipeline Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-xs">
            <div className="p-3 bg-white/2 rounded-xl border border-white/5">
              <strong className="text-accent-cyan block mb-1">01. Citizen Complaint</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Accepts incident files, generates a unique file hash, checks client certificates, and registers the complaint record.
              </p>
            </div>
            <div className="p-3 bg-white/2 rounded-xl border border-white/5">
              <strong className="text-red-400 block mb-1">02. Triage & Risk Prediction</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Runs NLP models to categorize threat type, calculate severity probability, and isolate suspect phone, bank account, and UPI endpoints.
              </p>
            </div>
            <div className="p-3 bg-white/2 rounded-xl border border-white/5">
              <strong className="text-accent-purple block mb-1">03. LLM Legal Analysis</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Gemini processes text, identifies legal violations (IPC), generates cross-case summaries, and formulates police action checklists.
              </p>
            </div>
            <div className="p-3 bg-white/2 rounded-xl border border-white/5">
              <strong className="text-green-400 block mb-1">04. Knowledge Graph Connection</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Syncs suspect details into Neo4j graph DB, linking phone numbers and accounts to match existing crime rings and alert clusters.
              </p>
            </div>
            <div className="p-3 bg-white/2 rounded-xl border border-white/5">
              <strong className="text-yellow-400 block mb-1">05. Police Action Brief</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Fuses reports and signatures into a secure PDF, registers geo-locations on the map, and pushes notifications directly to officer queues.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PoliceOrchestrator;
