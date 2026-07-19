import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import TopNavigation from "@/components/layout/TopNavigation";
import Footer from "@/components/layout/Footer";
import {
  FileText, MessageSquare, Banknote, Bell,
  PlusCircle, Shield, CheckCircle, Clock, AlertTriangle
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const myCases = [
    { id: "RS-2026-001280", type: "UPI Fraud", status: "In Progress", risk: 78, date: "Jul 15, 2026" },
    { id: "RS-2026-001142", type: "Phishing Email", status: "Resolved", risk: 55, date: "Jul 10, 2026" },
    { id: "RS-2026-000987", type: "Lottery Scam", status: "Resolved", risk: 40, date: "Jun 28, 2026" },
  ];

  const actions = [
    { icon: <PlusCircle size={22} className="text-accent-cyan" />, label: "File New Complaint", desc: "Report a new cyber fraud incident", path: "/complaints/new", color: "border-accent-cyan/20 hover:border-accent-cyan/40 hover:bg-accent-cyan/5" },
    { icon: <MessageSquare size={22} className="text-green-400" />, label: "AI Safety Chatbot", desc: "Get instant fraud prevention guidance", path: "/chatbot", color: "border-green-400/20 hover:border-green-400/40 hover:bg-green-400/5" },
    { icon: <Banknote size={22} className="text-yellow-400" />, label: "Check Currency Note", desc: "Verify if a banknote is genuine", path: "/counterfeit", color: "border-yellow-400/20 hover:border-yellow-400/40 hover:bg-yellow-400/5" },
    { icon: <Bell size={22} className="text-accent-purple" />, label: "My Notifications", desc: "View case updates and alerts", path: "/notifications", color: "border-accent-purple/20 hover:border-accent-purple/40 hover:bg-accent-purple/5" },
  ];

  const statusIcon: Record<string, React.ReactNode> = {
    "In Progress": <Clock size={13} className="text-yellow-400" />,
    Resolved: <CheckCircle size={13} className="text-green-400" />,
    Pending: <AlertTriangle size={13} className="text-slate-400" />,
  };

  return (
    <div className="flex h-screen bg-[#081120] overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavigation
          title="Citizen Portal"
          breadcrumbs={[{ label: "Dashboard" }, { label: "My Cases" }]}
        />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Welcome Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl p-6 border border-accent-cyan/15 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent-cyan/5 via-transparent to-accent-blue/5" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 border border-accent-cyan/20 flex items-center justify-center">
                  <Shield size={22} className="text-accent-cyan" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Welcome back</p>
                  <h2 className="font-heading font-bold text-white text-xl">{user?.name || "Citizen"}</h2>
                  <p className="text-slate-500 text-xs">Raksha Shield Citizen Portal</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/complaints/new")}
                className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-5 py-3 rounded-xl text-sm"
              >
                <PlusCircle size={16} />
                File New Complaint
              </motion.button>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {actions.map((action, i) => (
              <motion.a
                key={i}
                href={action.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4, scale: 1.01 }}
                className={`glass-panel rounded-2xl p-5 border ${action.color} transition-all cursor-pointer`}
              >
                <div className="mb-3">{action.icon}</div>
                <p className="font-heading font-semibold text-white text-sm mb-1">{action.label}</p>
                <p className="text-slate-500 text-xs leading-relaxed">{action.desc}</p>
              </motion.a>
            ))}
          </div>

          {/* My Cases */}
          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-accent-cyan" />
                <h3 className="font-heading font-semibold text-white text-sm">My Cases</h3>
                <span className="text-xs bg-accent-cyan/10 text-accent-cyan px-2 py-0.5 rounded-full">{myCases.length}</span>
              </div>
              <a href="/complaints" className="text-xs text-accent-cyan hover:underline">View All</a>
            </div>

            {myCases.length === 0 ? (
              <div className="py-16 text-center">
                <Shield size={40} className="text-slate-700 mx-auto mb-4" />
                <p className="text-slate-500 text-sm">No complaints filed yet</p>
                <button
                  onClick={() => navigate("/complaints/new")}
                  className="mt-4 text-accent-cyan text-sm hover:underline"
                >
                  File your first complaint →
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {myCases.map((c) => (
                  <div key={c.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium font-heading">{c.id}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{c.type} • {c.date}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${c.risk >= 70 ? "bg-red-400" : c.risk >= 50 ? "bg-yellow-400" : "bg-green-400"}`} />
                      <span className="text-xs text-slate-400">Risk {c.risk}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-white/5">
                      {statusIcon[c.status]}
                      <span className="text-slate-300">{c.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default CitizenDashboard;
