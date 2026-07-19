/**
 * ChatWindow.tsx
 * Multi-modal Streaming investigation chat panel.
 * Supports file uploads, typing indicators, and citations cards.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, Paperclip, Phone, Mic, User, Brain } from "lucide-react";
import type { CopilotMessage } from "@/services/copilotService";

interface ChatWindowProps {
  messages?: CopilotMessage[];
  onSend: (msg: string) => void;
  isLoading?: boolean;
}

export const ChatWindow = ({ messages = [], onSend, isLoading = false }: ChatWindowProps) => {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  // Demo fallback log
  const STATIC_MESSAGES: CopilotMessage[] = [
    { id: "m1", session_id: "s1", sender: "copilot", content: "AI Forensic Assistant initialized. Ready to process case files, extract coordinates, or draft transaction freeze guidelines.", created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: "m2", session_id: "s1", sender: "user", content: "Summarize active case RS-2024-001234.", created_at: new Date(Date.now() - 1800000).toISOString() },
    { id: "m3", session_id: "s1", sender: "copilot", content: "Case RS-2024-001234 is a Digital Arrest scam involving suspected extortion of ₹45,000 from victim Siddharth G. via suspect bank drop handles under UPI address cbi-arrest@sbi.", created_at: new Date(Date.now() - 600000).toISOString(), citations: [{ title: "FIR Summary", source: "complaints/1" }] },
  ];

  const list = messages.length > 0 ? messages : STATIC_MESSAGES;

  return (
    <div className="glass-panel rounded-3xl border border-white/8 bg-[#091526]/75 flex flex-col h-[520px] overflow-hidden relative">
      {/* Background gradient */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-accent-purple/10 rounded-full blur-3xl pointer-events-none" />

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
        {list.map((msg, i) => {
          const isAI = msg.sender === "copilot";
          return (
            <motion.div
              key={msg.id || i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex gap-3.5 max-w-[85%] ${!isAI ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              {/* Avatar */}
              <div className={`w-8.5 h-8.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                isAI ? "bg-accent-purple/15 border-accent-purple/20 text-accent-purple" : "bg-white/5 border-white/10 text-slate-500"
              }`}>
                {isAI ? <Brain size={13} /> : <User size={13} />}
              </div>

              {/* Message block */}
              <div className="space-y-1.5 min-w-0">
                <div className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                  isAI
                    ? "bg-accent-purple/5 border border-accent-purple/15 text-slate-200 rounded-tl-none"
                    : "bg-accent-blue/15 border border-accent-blue/20 text-white rounded-tr-none"
                }`}>
                  <p>{msg.content}</p>
                </div>

                {/* Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 pl-1">
                    <span className="font-semibold uppercase tracking-wider">Citations:</span>
                    {msg.citations.map((c, idx) => (
                      <span key={idx} className="text-accent-cyan hover:underline cursor-pointer font-mono bg-white/3 border border-white/5 px-2 py-0.5 rounded">
                        {c.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* Thinking status */}
        {isLoading && (
          <div className="flex gap-3.5 mr-auto">
            <div className="w-8.5 h-8.5 rounded-full bg-accent-purple/10 border border-accent-purple/20 text-accent-purple flex items-center justify-center">
              <Brain size={13} className="animate-spin" />
            </div>
            <div className="bg-accent-purple/5 border border-accent-purple/15 text-slate-400 rounded-2xl rounded-tl-none p-3.5 text-xs flex gap-1">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-1.5 h-1.5 bg-accent-purple rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input controls */}
      <form onSubmit={handleSubmit} className="p-3 bg-white/2 border-t border-white/5 flex gap-2 items-center">
        <button type="button" className="p-2.5 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all" aria-label="Attach files">
          <Paperclip size={14} />
        </button>

        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Ask copilot to summarize case details or search logs (/summary)…"
          className="flex-1 bg-white/4 border border-white/8 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-xs focus:outline-none focus:border-accent-purple/35 focus:bg-white/6"
        />

        <button
          type="submit"
          disabled={!text.trim() || isLoading}
          className="p-2.5 bg-accent-purple/15 border border-accent-purple/20 text-accent-purple rounded-xl hover:bg-accent-purple/20 transition-all disabled:opacity-50"
          aria-label="Send prompt"
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
