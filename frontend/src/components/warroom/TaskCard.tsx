/**
 * TaskCard.tsx
 * Individual task items displaying details inside the War Room TaskBoard view.
 */
import { Calendar, User, CheckSquare } from "lucide-react";
import type { TaskItem } from "@/services/warRoomService";

interface TaskCardProps {
  task: TaskItem;
  onStatusChange?: (id: string, stat: string) => void;
}

export const TaskCard = ({ task, onStatusChange }: TaskCardProps) => {
  return (
    <div className="glass-panel border border-white/5 bg-white/2 rounded-xl p-3.5 space-y-2.5 text-xs">
      <div className="flex justify-between items-start">
        <span className="text-white font-semibold leading-tight pr-2">{task.title}</span>
        <span className={`text-[8px] uppercase tracking-widest font-bold px-2 py-0.5 rounded border ${
          task.priority === "high" ? "text-red-400 border-red-400/20 bg-red-400/10" : "text-yellow-400 border-yellow-400/20"
        }`}>{task.priority}</span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-slate-500">
        <span className="flex items-center gap-0.5"><User size={10} /> {task.assignee}</span>
        <span className="flex items-center gap-0.5"><Calendar size={10} /> {new Date(task.deadline).toLocaleDateString("en-IN")}</span>
      </div>
    </div>
  );
};

export default TaskCard;
