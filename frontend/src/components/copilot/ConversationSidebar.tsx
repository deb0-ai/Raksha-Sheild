/**
 * ConversationSidebar.tsx
 * Left column log list containing historical copilot sessions.
 */
import { MessageSquare, Calendar, ChevronRight } from "lucide-react";
import type { CopilotSession } from "@/services/copilotService";

interface ConversationSidebarProps {
  sessions?: CopilotSession[];
  activeSessionId?: string;
  onSelectSession: (id: string) => void;
}

const STATIC_SESSIONS: CopilotSession[] = [
  { id: "s1", title: "Digital Arrest case RS-1234 summary", updated_at: "10 mins ago" },
  { id: "s2", title: "Jamtara phishing call center links", updated_at: "2 hours ago" },
  { id: "s3", title: "UPI drop handle freeze process draft", updated_at: "1 day ago" },
];

export const ConversationSidebar = ({ sessions = [], activeSessionId = "s1", onSelectSession }: ConversationSidebarProps) => {
  const list = sessions.length > 0 ? sessions : STATIC_SESSIONS;

  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-4.5 space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare size={14} className="text-accent-purple" />
        <h3 className="text-white font-heading font-semibold text-xs">Conversations</h3>
      </div>

      <div className="space-y-1.5">
        {list.map(sess => (
          <button
            key={sess.id}
            onClick={() => onSelectSession(sess.id)}
            className={`w-full text-left rounded-xl p-3 flex items-center justify-between transition-all ${
              activeSessionId === sess.id
                ? "bg-accent-purple/10 border border-accent-purple/20 text-white"
                : "border border-transparent hover:bg-white/3 text-slate-400 hover:text-white"
            }`}
          >
            <div className="min-w-0 pr-2">
              <p className="font-semibold text-xs truncate leading-tight">{sess.title}</p>
              <span className="text-[9px] text-slate-500 font-mono mt-1 block">{sess.updated_at}</span>
            </div>
            <ChevronRight size={12} className="text-slate-600 flex-shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ConversationSidebar;
