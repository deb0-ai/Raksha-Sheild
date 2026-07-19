/**
 * TaskBoard.tsx — War Room Task Board column layout
 * Splits task items into Todo, In Progress, and Completed categories.
 */
import { motion } from "framer-motion";
import { ListTodo, RefreshCw, Layers } from "lucide-react";
import TaskCard from "@/components/warroom/TaskCard";
import type { TaskItem } from "@/services/warRoomService";

const STATIC_TASKS: TaskItem[] = [
  { id: "1", title: "Extract GPS exif data from victim screenshot", assignee: "Officer Rajesh", status: "todo", priority: "medium", deadline: new Date(Date.now() + 86400000).toISOString() },
  { id: "2", title: "Verify transaction transfer hashes", assignee: "AI Assistant", status: "in_progress", priority: "high", deadline: new Date().toISOString() },
  { id: "3", title: "Submit frozen account guidelines to SBI Cell", assignee: "Supervisor Rao", status: "done", priority: "high", deadline: new Date(Date.now() - 3600000).toISOString() },
];

export const TaskBoard = () => {
  const columns = [
    { key: "todo", label: "To Do List", color: "border-slate-500/25 bg-slate-500/3" },
    { key: "in_progress", label: "In Active Review", color: "border-orange-500/25 bg-orange-500/3" },
    { key: "done", label: "Task Completed", color: "border-green-500/25 bg-green-500/3" },
  ];

  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <ListTodo size={15} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Incident Task Board</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map(col => {
          const colTasks = STATIC_TASKS.filter(t => t.status === col.key);
          return (
            <div key={col.key} className={`rounded-xl border p-3.5 space-y-3 ${col.color}`}>
              <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-slate-400 border-b border-white/5 pb-2">
                <span>{col.label}</span>
                <span className="font-mono bg-white/5 px-2 rounded-full">{colTasks.length}</span>
              </div>

              <div className="space-y-2.5">
                {colTasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TaskBoard;
