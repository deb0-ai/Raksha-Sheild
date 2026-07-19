/**
 * PathExplorer.tsx
 * Shortest path investigator selectors. Traces pathways between two nodes.
 */
import { useState } from "react";
import { GitBranch, Search, Loader2 } from "lucide-react";

interface PathExplorerProps {
  onSearch: (src: string, tgt: string) => void;
  isLoading?: boolean;
}

export const PathExplorer = ({ onSearch, isLoading = false }: PathExplorerProps) => {
  const [src, setSrc] = useState("");
  const [tgt, setTgt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!src.trim() || !tgt.trim()) return;
    onSearch(src.trim(), tgt.trim());
  };

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-4 space-y-4">
      <div className="flex items-center gap-2">
        <GitBranch size={14} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Path Investigation</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2 text-xs">
          <div>
            <label className="text-slate-500 text-[10px] uppercase font-semibold mb-1 block">Source Entity ID</label>
            <input
              value={src}
              onChange={e => setSrc(e.target.value)}
              placeholder="e.g. +91-98765-43210 or case ID"
              className="w-full bg-white/4 border border-white/8 rounded-xl px-3 py-2 text-white placeholder:text-slate-600 text-xs focus:outline-none"
            />
          </div>
          <div>
            <label className="text-slate-500 text-[10px] uppercase font-semibold mb-1 block">Target Entity ID</label>
            <input
              value={tgt}
              onChange={e => setTgt(e.target.value)}
              placeholder="e.g. cbi-arrest@sbi"
              className="w-full bg-white/4 border border-white/8 rounded-xl px-3 py-2 text-white placeholder:text-slate-600 text-xs focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!src.trim() || !tgt.trim() || isLoading}
          className="w-full flex items-center justify-center gap-1.5 bg-accent-cyan text-[#081120] font-bold py-2 rounded-xl text-xs disabled:opacity-50 hover:scale-[1.01] transition-transform"
        >
          {isLoading ? <Loader2 size={12} className="animate-spin" /> : <Search size={12} />}
          Find Shortest Pathway
        </button>
      </form>
    </div>
  );
};

export default PathExplorer;
