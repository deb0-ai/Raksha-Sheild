/**
 * CommandPalette.tsx
 * Command Palette (Ctrl + K) overlay widget.
 * Enables quick search, route navigations, AI commands, and status toggles.
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, FolderIcon, HelpCircle, Terminal } from "lucide-react";

export const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setOpen(o => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const commands = [
    { label: "Navigate: Citizen Dashboard", path: "/citizen/dashboard", icon: <FolderIcon size={12} /> },
    { label: "Navigate: Police Command Center", path: "/police/dashboard", icon: <FolderIcon size={12} /> },
    { label: "Navigate: Fraud Clusters Graph", path: "/fraud-graph/clusters", icon: <Terminal size={12} /> },
    { label: "Navigate: GIS Heatmap", path: "/gis/heatmap", icon: <Sparkles size={12} /> },
    { label: "Command: Run AI Scam Check", path: "/ai/scam-analyzer", icon: <Sparkles size={12} /> },
  ];

  const filtered = commands.filter(cmd => !query || cmd.label.toLowerCase().includes(query.toLowerCase()));

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#081120]/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-lg bg-[#060D1A] border border-white/8 rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.5)]"
        >
          {/* Search Input */}
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/5">
            <Search size={14} className="text-slate-500" />
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search command directory (or ESC to exit)..."
              className="flex-1 bg-transparent text-white placeholder:text-slate-600 text-xs focus:outline-none"
            />
          </div>

          {/* Results list */}
          <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="text-slate-500 text-xs py-3 text-center">No commands found matching filter.</p>
            ) : (
              filtered.map((cmd, i) => (
                <button
                  key={i}
                  onClick={() => { navigate(cmd.path); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs hover:bg-white/5 text-slate-300 hover:text-white transition-colors text-left"
                >
                  <span className="text-slate-500">{cmd.icon}</span>
                  <span>{cmd.label}</span>
                </button>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CommandPalette;
