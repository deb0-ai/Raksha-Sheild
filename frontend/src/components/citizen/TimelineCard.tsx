/**
 * TimelineCard.tsx
 * A single event/update in a vertical timeline for ComplaintDetails.
 */
import { motion } from "framer-motion";
import { CheckCircle, Clock, AlertCircle, FileText, User, Brain } from "lucide-react";

export type TimelineEventType =
  | "submitted"
  | "assigned"
  | "ai_analyzed"
  | "investigation_started"
  | "update"
  | "resolved"
  | "closed";

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  description?: string;
  actor?: string;
  timestamp: string;
}

const EVENT_CONFIG: Record<TimelineEventType, {
  icon: React.ReactNode;
  iconBg: string;
  lineColor: string;
}> = {
  submitted: { icon: <FileText size={13} />, iconBg: "bg-accent-blue/20 text-accent-blue border-accent-blue/30", lineColor: "bg-accent-blue/30" },
  assigned: { icon: <User size={13} />, iconBg: "bg-accent-purple/20 text-accent-purple border-accent-purple/30", lineColor: "bg-accent-purple/30" },
  ai_analyzed: { icon: <Brain size={13} />, iconBg: "bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30", lineColor: "bg-accent-cyan/30" },
  investigation_started: { icon: <AlertCircle size={13} />, iconBg: "bg-yellow-400/20 text-yellow-400 border-yellow-400/30", lineColor: "bg-yellow-400/30" },
  update: { icon: <Clock size={13} />, iconBg: "bg-slate-400/20 text-slate-400 border-slate-400/30", lineColor: "bg-slate-400/20" },
  resolved: { icon: <CheckCircle size={13} />, iconBg: "bg-green-400/20 text-green-400 border-green-400/30", lineColor: "bg-green-400/30" },
  closed: { icon: <CheckCircle size={13} />, iconBg: "bg-slate-500/20 text-slate-500 border-slate-500/30", lineColor: "bg-slate-500/20" },
};

interface TimelineCardProps {
  event: TimelineEvent;
  isLast?: boolean;
  index?: number;
}

export const TimelineCard = ({ event, isLast = false, index = 0 }: TimelineCardProps) => {
  const cfg = EVENT_CONFIG[event.type];
  const date = new Date(event.timestamp);

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="flex gap-4"
    >
      {/* Timeline line + dot */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className={`w-8 h-8 rounded-full border flex items-center justify-center ${cfg.iconBg}`}>
          {cfg.icon}
        </div>
        {!isLast && (
          <div className={`w-px flex-1 mt-2 min-h-[28px] ${cfg.lineColor}`} />
        )}
      </div>

      {/* Content */}
      <div className={`flex-1 pb-6 ${isLast ? "" : ""}`}>
        <div className="glass-panel rounded-xl p-4 border border-white/5">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-white text-sm font-semibold">{event.title}</p>
            <p className="text-slate-600 text-xs flex-shrink-0">
              {date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              {" "}
              {date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          {event.description && (
            <p className="text-slate-400 text-xs leading-relaxed">{event.description}</p>
          )}
          {event.actor && (
            <p className="text-slate-600 text-xs mt-2 flex items-center gap-1">
              <User size={10} /> {event.actor}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TimelineCard;
