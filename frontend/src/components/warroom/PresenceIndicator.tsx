/**
 * PresenceIndicator.tsx
 * Details online presence status markers of active department officers.
 */
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import type { PresenceUser } from "@/services/warRoomService";

const STATIC_USERS: PresenceUser[] = [
  { id: "u1", name: "Inspector Rajesh Sharma", role: "Investigating Officer", is_online: true },
  { id: "u2", name: "Superintendent K. Rao", role: "Command Supervisor", is_online: true },
  { id: "u3", name: "Dr. A. Sen (AI Architect)", role: "System Administrator", is_online: false },
];

export const PresenceIndicator = () => {
  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-4.5 space-y-4">
      <div className="flex items-center gap-2">
        <Users size={14} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Active Officers</h3>
      </div>

      <div className="space-y-3 text-xs">
        {STATIC_USERS.map(user => (
          <div key={user.id} className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold leading-none mb-1">{user.name}</p>
              <p className="text-slate-500 text-[10px]">{user.role}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${user.is_online ? "bg-green-400 animate-pulse" : "bg-slate-700"}`} />
              <span className="text-[10px] font-mono text-slate-500">{user.is_online ? "Online" : "Offline"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PresenceIndicator;
