/**
 * TeamCollaboration.tsx — War Room Shared Chat Panel
 * Real-time collaborative investigation chat room.
 */
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Users, Shield, Zap, Pin, AlertTriangle, MessageSquare, Bot } from "lucide-react";

// Static investigator presence
const TEAM = [
  { id: "1", name: "Inspector Sharma", role: "Lead Investigator", avatar: "IS", color: "bg-blue-500", online: true },
  { id: "2", name: "AI Assistant", role: "Gemini AI Copilot", avatar: "AI", color: "bg-purple-500", online: true },
  { id: "3", name: "Inspector Mehta", role: "Cyber Cell Officer", avatar: "IM", color: "bg-cyan-600", online: true },
  { id: "4", name: "ACP Reddy", role: "Supervisory Officer", avatar: "AR", color: "bg-red-700", online: false },
];

const INITIAL_MESSAGES = [
  {
    id: "1", sender: "IS", senderName: "Inspector Sharma", text: "Suspect UPI ID traced to a burner registered in Jharkhand. Running Neo4j cluster trace now.", ts: new Date(Date.now() - 300000).toISOString(), isPinned: false, type: "chat"
  },
  {
    id: "2", sender: "AI", senderName: "Gemini AI", text: "Graph analysis indicates this UPI belongs to a network of 14 interconnected accounts. High probability of a coordinated fraud ring — recommend immediate freeze order.", ts: new Date(Date.now() - 240000).toISOString(), isPinned: true, type: "ai"
  },
  {
    id: "3", sender: "IM", senderName: "Inspector Mehta", text: "Victim bank statement received. Flagging for risk escalation.", ts: new Date(Date.now() - 120000).toISOString(), isPinned: false, type: "chat"
  },
];

const Avatar = ({ initials, color, size = "w-8 h-8" }: { initials: string; color: string; size?: string }) => (
  <div className={`${size} ${color} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}
    style={{ fontSize: "10px" }}>
    {initials}
  </div>
);

const TeamCollaboration = () => {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = {
      id: Date.now().toString(),
      sender: "ME",
      senderName: "You",
      text: input.trim(),
      ts: new Date().toISOString(),
      isPinned: false,
      type: "chat" as const,
    };
    setMessages(prev => [...prev, newMsg]);
    setInput("");
  };

  const pinnedMessages = messages.filter(m => m.isPinned);

  return (
    <div className="glass-panel border border-white/8 rounded-2xl flex flex-col" style={{ height: "460px" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare size={14} className="text-accent-cyan" />
          <h3 className="text-white font-heading font-semibold text-sm">Incident War Room Chat</h3>
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        </div>
        <div className="flex items-center gap-1">
          {TEAM.filter(t => t.online).map(m => (
            <div key={m.id} className={`w-6 h-6 ${m.color} rounded-full flex items-center justify-center text-white border-2 border-[#060D1A]`}
              style={{ fontSize: "8px", marginLeft: "-4px" }} title={m.name}>
              {m.avatar}
            </div>
          ))}
          <span className="text-slate-500 text-[10px] ml-2">{TEAM.filter(t => t.online).length} online</span>
        </div>
      </div>

      {/* Pinned messages */}
      {pinnedMessages.length > 0 && (
        <div className="px-4 py-2 border-b border-white/5 bg-purple-500/5 flex-shrink-0">
          {pinnedMessages.map(pm => (
            <div key={pm.id} className="flex items-start gap-2 text-xs">
              <Pin size={10} className="text-purple-400 flex-shrink-0 mt-0.5" />
              <span className="text-purple-300 font-medium">{pm.senderName}:</span>
              <span className="text-slate-400 truncate">{pm.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        <AnimatePresence>
          {messages.map((msg) => {
            const isMe = msg.sender === "ME";
            const isAI = msg.type === "ai";
            const team = TEAM.find(t => t.avatar === msg.sender);

            return (
              <motion.div key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-2.5 ${isMe ? "flex-row-reverse" : ""}`}
              >
                {isAI ? (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={14} className="text-white" />
                  </div>
                ) : (
                  <Avatar initials={msg.sender} color={team?.color ?? "bg-slate-600"} />
                )}
                <div className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-0.5`}>
                  {!isMe && (
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-semibold ${isAI ? "text-purple-400" : "text-slate-400"}`}>{msg.senderName}</span>
                      {isAI && <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded-full border border-purple-500/20">AI</span>}
                    </div>
                  )}
                  <div className={`px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                    isMe 
                      ? "bg-accent-cyan/15 border border-accent-cyan/20 text-white rounded-tr-sm" 
                      : isAI 
                        ? "bg-purple-500/10 border border-purple-500/20 text-slate-200 rounded-tl-sm" 
                        : "bg-white/5 border border-white/8 text-slate-300 rounded-tl-sm"
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-600 px-1">
                    {new Date(msg.ts).toLocaleTimeString("en-IN", { timeStyle: "short" })}
                    {msg.isPinned && <span className="ml-1 text-purple-500">📌</span>}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2 bg-[#081120] border border-white/10 rounded-xl px-3 py-2 focus-within:border-accent-cyan/40 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Send a message to the incident team..."
            className="flex-1 bg-transparent outline-none text-xs text-white placeholder:text-slate-600"
          />
          <button onClick={handleSend} disabled={!input.trim()}
            className="text-accent-cyan disabled:text-slate-600 p-1 hover:bg-accent-cyan/10 rounded-lg transition-colors">
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeamCollaboration;
