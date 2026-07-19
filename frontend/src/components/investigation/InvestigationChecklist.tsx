/**
 * InvestigationChecklist.tsx
 * Lists standard tasks for cybercrime cases with status checkboxes.
 */
import { useState } from "react";
import { CheckSquare, Square, ShieldCheck } from "lucide-react";

interface ChecklistItem {
  id: string;
  task: string;
  completed: boolean;
  role: "Police" | "Admin";
}

const DEFAULT_TASKS: ChecklistItem[] = [
  { id: "c1", task: "Extract forensic metadata hash values", completed: true, role: "Police" },
  { id: "c2", task: "Log WhatsApp call voice transcripts", completed: true, role: "Police" },
  { id: "c3", task: "Request formal bank transaction freeze order", completed: false, role: "Police" },
  { id: "c4", task: "Submit unified report to state cyber unit", completed: false, role: "Admin" },
];

export const InvestigationChecklist = () => {
  const [tasks, setTasks] = useState<ChecklistItem[]>(DEFAULT_TASKS);

  const toggleTask = (id: string) => {
    setTasks(t => t.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck size={16} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Investigation Checklist</h3>
      </div>

      <div className="space-y-2.5">
        {tasks.map(item => (
          <div
            key={item.id}
            onClick={() => toggleTask(item.id)}
            className="flex items-start gap-3 cursor-pointer select-none text-xs"
          >
            <span className="text-slate-500 mt-0.5">
              {item.completed ? <CheckSquare size={13} className="text-accent-cyan" /> : <Square size={13} />}
            </span>
            <span className={item.completed ? "text-slate-500 line-through" : "text-slate-300"}>
              {item.task}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InvestigationChecklist;
