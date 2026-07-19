/**
 * RoleManagementTable.tsx
 * Admin center permission configuration matrix.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Shield, Lock } from "lucide-react";
import type { AdminRole } from "@/services/adminService";

const STATIC_ROLES: AdminRole[] = [
  {
    id: "r1", name: "Citizen", description: "Default public user role. File complaints, run scans.",
    permissions: [
      { module: "Complaints", read: true, write: true, delete: false },
      { module: "AI Scans", read: true, write: true, delete: false },
      { module: "Investigation", read: false, write: false, delete: false },
      { module: "Graph Analytics", read: false, write: false, delete: false },
      { module: "Admin Controls", read: false, write: false, delete: false },
    ],
  },
  {
    id: "r2", name: "Police", description: "Investigating Officer. Access case records, AI reports, network graphs.",
    permissions: [
      { module: "Complaints", read: true, write: true, delete: false },
      { module: "AI Scans", read: true, write: true, delete: false },
      { module: "Investigation", read: true, write: true, delete: false },
      { module: "Graph Analytics", read: true, write: false, delete: false },
      { module: "Admin Controls", read: false, write: false, delete: false },
    ],
  },
  {
    id: "r3", name: "Admin", description: "System operations manager. User verification, database health.",
    permissions: [
      { module: "Complaints", read: true, write: true, delete: true },
      { module: "AI Scans", read: true, write: true, delete: false },
      { module: "Investigation", read: true, write: true, delete: true },
      { module: "Graph Analytics", read: true, write: true, delete: false },
      { module: "Admin Controls", read: true, write: true, delete: false },
    ],
  },
  {
    id: "r4", name: "Super Admin", description: "Full national cybersecurity controls and permission configurations.",
    permissions: [
      { module: "Complaints", read: true, write: true, delete: true },
      { module: "AI Scans", read: true, write: true, delete: true },
      { module: "Investigation", read: true, write: true, delete: true },
      { module: "Graph Analytics", read: true, write: true, delete: true },
      { module: "Admin Controls", read: true, write: true, delete: true },
    ],
  },
];

export const RoleManagementTable = () => {
  const [selectedRole, setSelectedRole] = useState<string>("r3");
  const role = STATIC_ROLES.find(r => r.id === selectedRole) ?? STATIC_ROLES[2];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Left: Role list */}
      <div className="space-y-2">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Roles</p>
        {STATIC_ROLES.map(r => (
          <div
            key={r.id}
            onClick={() => setSelectedRole(r.id)}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              selectedRole === r.id ? "border-accent-purple/35 bg-accent-purple/5" : "border-white/5 bg-white/2 hover:border-white/10"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Shield size={14} className={selectedRole === r.id ? "text-accent-purple" : "text-slate-500"} />
              <span className="text-white text-sm font-semibold">{r.name}</span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed">{r.description}</p>
          </div>
        ))}
      </div>

      {/* Right: Permission Matrix (2/3 columns) */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center gap-2">
          <Lock size={15} className="text-accent-purple" />
          <h3 className="font-heading font-semibold text-white text-sm">Permission Configuration — {role.name}</h3>
        </div>

        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <div className="grid grid-cols-4 px-5 py-3 border-b border-white/5 bg-white/3 text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span className="col-span-2">Module</span>
            <span className="text-center">Read</span>
            <span className="text-center">Write</span>
          </div>

          <div className="divide-y divide-white/5">
            {role.permissions.map((p, i) => (
              <div key={i} className="grid grid-cols-4 items-center px-5 py-3.5 hover:bg-white/2 text-xs">
                <span className="col-span-2 text-white font-medium">{p.module}</span>
                <span className="flex justify-center">
                  {p.read ? <Check size={14} className="text-green-400" /> : <X size={14} className="text-red-400" />}
                </span>
                <span className="flex justify-center">
                  {p.write ? <Check size={14} className="text-green-400" /> : <X size={14} className="text-red-400" />}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-600 text-[10px]">Permission changes require Super Admin authorization overrides.</p>
      </div>
    </div>
  );
};

export default RoleManagementTable;
