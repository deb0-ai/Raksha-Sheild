/**
 * AIInputPanel.tsx
 * Advanced Multi-Input Command Console (Copilot style).
 * Supports plain text prompts, URL, Phone numbers, or UPI IDs.
 */
import { useState } from "react";
import { Send, Globe, Phone, Hash, FileText, Brain, Loader2 } from "lucide-react";

interface AIInputPanelProps {
  onAnalyze: (type: "text" | "url" | "phone" | "upi", content: string) => void;
  isLoading?: boolean;
}

export const AIInputPanel = ({ onAnalyze, isLoading = false }: AIInputPanelProps) => {
  const [activeTab, setActiveTab] = useState<"text" | "url" | "phone" | "upi">("text");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAnalyze(activeTab, content.trim());
  };

  const placeholders = {
    text: "Paste suspicious email, SMS content, WhatsApp chat logs, or Telegram texts…",
    url: "Enter suspicious link, domain name, or portal URL (e.g. hdfc-secures.com)…",
    phone: "Enter suspect's 10-digit mobile number or call identifier…",
    upi: "Enter suspect's UPI handle (e.g. refund-desk@ybl)…",
  };

  const tabs: { key: "text" | "url" | "phone" | "upi"; label: string; icon: React.ReactNode }[] = [
    { key: "text", label: "Text Log", icon: <FileText size={12} /> },
    { key: "url", label: "Link/URL", icon: <Globe size={12} /> },
    { key: "phone", label: "Phone", icon: <Phone size={12} /> },
    { key: "upi", label: "UPI Handle", icon: <Hash size={12} /> },
  ];

  return (
    <div className="glass-panel rounded-3xl border border-white/8 p-5 bg-[#091526]/75 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-accent-purple/10 rounded-full blur-2xl pointer-events-none" />

      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {tabs.map(t => (
          <button
            key={t.key}
            type="button"
            onClick={() => { setActiveTab(t.key); setContent(""); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === t.key
                ? "bg-accent-purple/10 border border-accent-purple/20 text-accent-purple"
                : "border border-white/5 text-slate-500 hover:text-slate-300"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          {activeTab === "text" ? (
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={placeholders.text}
              rows={4}
              className="w-full bg-white/3 border border-white/8 rounded-2xl px-4 py-3 text-white placeholder:text-slate-600 text-xs focus:outline-none focus:border-accent-purple/35 focus:bg-white/5 resize-none transition-all"
            />
          ) : (
            <input
              type="text"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={placeholders[activeTab]}
              className="w-full bg-white/3 border border-white/8 rounded-2xl px-4 py-3 text-white placeholder:text-slate-600 text-xs focus:outline-none focus:border-accent-purple/35 focus:bg-white/5 transition-all"
            />
          )}
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Brain size={11} className="text-accent-purple" />
            <span>Underpinned by Gemini model overrides</span>
          </div>
          <button
            type="submit"
            disabled={!content.trim() || isLoading}
            className="flex items-center gap-1.5 bg-gradient-to-r from-accent-purple to-accent-blue text-white px-5 py-2.5 rounded-xl text-xs font-bold font-heading hover:scale-102 transition-transform disabled:opacity-50"
          >
            {isLoading ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            Scan Content
          </button>
        </div>
      </form>
    </div>
  );
};

export default AIInputPanel;
