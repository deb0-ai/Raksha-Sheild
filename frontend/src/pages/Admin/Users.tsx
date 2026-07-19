/**
 * Users.tsx — Admin User Management
 * Manage citizens, officers, and administrators with search and status toggles.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Search, Plus, Trash2, Edit2, ShieldAlert, UserCheck, RefreshCw, X } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAdminUsers, useCreateAdminUser, useUpdateAdminUser, useDeleteAdminUser } from "@/hooks/useAdminData";
import type { AdminUser } from "@/services/adminService";

const STATIC_USERS: AdminUser[] = [
  { id: "u1", name: "Inspector Raj Sharma", email: "raj.sharma@police.gov.in", phone: "+91-98765-43210", role: "Police", status: "active", department: "Cyber Crime Unit", badge_number: "DL-4521", created_at: new Date().toISOString() },
  { id: "u2", name: "Priya Mehta", email: "priya.mehta@police.gov.in", phone: "+91-87654-32109", role: "Police", status: "active", department: "Fraud Cell", badge_number: "MH-2891", created_at: new Date().toISOString() },
  { id: "u3", name: "Anil Kumar", email: "anil.kumar@admin.gov.in", phone: "+91-76543-21098", role: "Admin", status: "active", created_at: new Date().toISOString() },
  { id: "u4", name: "Siddharth Goel", email: "siddharth@citizen.com", phone: "+91-99887-76655", role: "Citizen", status: "active", created_at: new Date().toISOString() },
  { id: "u5", name: "Deactivated Officer", email: "stale@police.gov.in", phone: "+91-55443-32211", role: "Police", status: "deactivated", created_at: new Date().toISOString() },
];

const UserModal = ({
  user, onClose, onSave,
}: {
  user: Partial<AdminUser> | null; onClose: () => void; onSave: (data: Partial<AdminUser>) => void;
}) => {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    role: user?.role ?? "Citizen",
    status: user?.status ?? "active",
    department: user?.department ?? "",
    badge_number: user?.badge_number ?? "",
  });

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
        className="bg-[#0D1829] border border-white/10 rounded-3xl p-6 max-w-md w-full space-y-4"
        onClick={e => e.stopPropagation()}>
        <h3 className="font-heading font-bold text-white text-lg">{user?.id ? "Edit User" : "Create New User"}</h3>
        <div className="space-y-3">
          <div>
            <label className="text-slate-400 text-xs mb-1 block">Full Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
          <div>
            <label className="text-slate-400 text-xs mb-1 block">Email</label>
            <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
          <div>
            <label className="text-slate-400 text-xs mb-1 block">Phone</label>
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
          <div>
            <label className="text-slate-400 text-xs mb-1 block">Role</label>
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as AdminUser["role"] }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm">
              {["Citizen", "Police", "Admin", "Super Admin"].map(r => <option key={r} value={r} className="bg-[#081120]">{r}</option>)}
            </select>
          </div>
          {form.role === "Police" && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Department</label>
                <input value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Badge Number</label>
                <input value={form.badge_number} onChange={e => setForm(f => ({ ...f, badge_number: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm">Cancel</button>
          <button onClick={() => onSave({ ...user, ...form })} className="flex-1 bg-accent-purple text-white font-bold py-2.5 rounded-xl text-sm">Save</button>
        </div>
      </motion.div>
    </div>
  );
};

const UsersPage = () => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [modalUser, setModalUser] = useState<Partial<AdminUser> | null>(null);

  const { data: users, isLoading, refetch } = useAdminUsers({ search, role: roleFilter || undefined });
  const { mutateAsync: createUser } = useCreateAdminUser();
  const { mutateAsync: updateUser } = useUpdateAdminUser();
  const { mutateAsync: deleteUser } = useDeleteAdminUser();

  const displayUsers = users ?? STATIC_USERS.filter(u => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (roleFilter && u.role !== roleFilter) return false;
    return true;
  });

  const handleSave = async (data: Partial<AdminUser>) => {
    if (data.id) {
      await updateUser({ id: data.id, payload: data });
    } else {
      await createUser(data);
    }
    setModalUser(null);
  };

  return (
    <DashboardLayout
      title="User Management"
      breadcrumbs={[{ label: "Command Center" }, { label: "Users" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-bold text-2xl text-white">System Users</h1>
          <div className="flex gap-2">
            <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button onClick={() => setModalUser({})} className="flex items-center gap-1.5 bg-accent-purple text-white px-4 py-2.5 rounded-xl text-sm font-bold">
              <Plus size={14} /> Create User
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder:text-slate-600 text-sm focus:outline-none" />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-slate-400 text-xs focus:outline-none">
            <option value="" className="bg-[#081120]">All Roles</option>
            {["Citizen", "Police", "Admin", "Super Admin"].map(r => <option key={r} value={r} className="bg-[#081120]">{r}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-white/3 border-b border-white/5 text-slate-500">
              <tr>
                <th className="py-3 px-4 text-left font-semibold uppercase">User</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">Role</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">Department</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">Status</th>
                <th className="py-3 px-4 text-right font-semibold uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {displayUsers.map(user => (
                <tr key={user.id} className="hover:bg-white/2">
                  <td className="py-3.5 px-4">
                    <p className="text-white font-medium">{user.name}</p>
                    <p className="text-slate-500 text-[10px]">{user.email} · {user.phone}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 font-semibold">{user.role}</td>
                  <td className="py-3.5 px-4 text-slate-500">{user.department ?? "—"}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] ${
                      user.status === "active" ? "text-green-400 bg-green-400/10 border-green-400/20" : "text-red-400 bg-red-400/10 border-red-400/20"
                    }`}>{user.status}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button onClick={() => setModalUser(user)} className="text-slate-500 hover:text-accent-cyan transition-colors" aria-label="Edit"><Edit2 size={12} /></button>
                    <button onClick={() => deleteUser(user.id)} className="text-slate-500 hover:text-red-400 transition-colors" aria-label="Delete"><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {modalUser && <UserModal user={modalUser} onClose={() => setModalUser(null)} onSave={handleSave} />}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default UsersPage;
