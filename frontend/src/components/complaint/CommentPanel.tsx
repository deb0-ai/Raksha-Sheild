/**
 * CommentPanel.tsx
 * Unified communication panel for Citizens, Officers, and Admin discussions.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Send, User, MessageSquare, Brain } from "lucide-react";
import { useComplaintComments, useAddComment } from "@/hooks/useComplaintData";

interface CommentPanelProps {
  complaintId: string;
}

export const CommentPanel = ({ complaintId }: CommentPanelProps) => {
  const { data: comments, isLoading } = useComplaintComments(complaintId);
  const { mutateAsync: addComment, isPending } = useAddComment();
  const [text, setText] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await addComment({ id: complaintId, comment: text.trim() });
    setText("");
  };

  // Static fallback messages
  const STATIC_MESSAGES = [
    { id: "m1", author_name: "Siddharth Goel (Citizen)", author_role: "Citizen", comment: "I have uploaded the WhatsApp chat screenshots showing the UPI QR code suspect sent me.", created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: "m2", author_name: "Inspector Raj Sharma", author_role: "Police", comment: "Received. I have requested bank statement matching the transaction amount ₹45,000.", created_at: new Date(Date.now() - 1800000).toISOString() },
    { id: "m3", author_name: "Gemini AI Assistant", author_role: "AI Model", comment: "Fraud patterns match QR Code buyer scam series in Maharashtra. Risk calculated at 84/100.", created_at: new Date(Date.now() - 600000).toISOString() },
  ];

  const list = comments && comments.length > 0 ? comments : STATIC_MESSAGES;

  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col h-[400px]">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-white/5 bg-white/2">
        <MessageSquare size={14} className="text-accent-cyan" />
        <h3 className="font-heading font-semibold text-white text-xs">Communication Center</h3>
      </div>

      {/* Message history */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
        {isLoading ? (
          [0,1,2].map(i => <div key={i} className="h-14 bg-white/3 rounded-xl animate-pulse" />)
        ) : (
          list.map((msg, i) => {
            const isAI = msg.author_role === "AI Model";
            const isCitizen = msg.author_role === "Citizen";

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`flex gap-2.5 max-w-[85%] ${isCitizen ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 ${
                  isAI ? "bg-accent-purple/10 border-accent-purple/20 text-accent-purple" : "bg-white/5 border-white/10 text-slate-500"
                }`}>
                  {isAI ? <Brain size={12} /> : <User size={12} />}
                </div>

                {/* Bubble */}
                <div className={`rounded-2xl p-3 text-xs ${
                  isCitizen
                    ? "bg-accent-blue/10 border border-accent-blue/20 text-white rounded-tr-none"
                    : isAI
                    ? "bg-accent-purple/5 border border-accent-purple/15 text-slate-300 rounded-tl-none"
                    : "bg-white/3 border border-white/5 text-slate-300 rounded-tl-none"
                }`}>
                  <div className="flex justify-between items-center gap-4 mb-1">
                    <span className="font-semibold text-slate-400">{msg.author_name}</span>
                    <span className="text-slate-600 text-[10px]">
                      {new Date(msg.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="leading-relaxed">{msg.comment}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Input row */}
      <form onSubmit={handleSend} className="p-3 border-t border-white/5 bg-white/2 flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type your message to citizen/officer…"
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-xs focus:outline-none focus:border-accent-cyan/30"
        />
        <button
          type="submit"
          disabled={!text.trim() || isPending}
          className="p-2.5 bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan rounded-xl hover:bg-accent-cyan/15 transition-all disabled:opacity-50"
          aria-label="Send message"
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};

export default CommentPanel;
