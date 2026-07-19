import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, FileText, Shield, MessageSquare, Share2,
  BarChart3, Map, Bell, Settings, User, LogOut, ChevronLeft,
  ChevronRight, AlertTriangle, Banknote, Brain, PlusCircle,
  History, BookOpen, Phone, Lightbulb, Search, ClipboardList,
  ChevronDown, Users, TrendingUp, Building2, Server, Cpu
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  roles?: string[];
  badge?: number;
  children?: Omit<NavItem, "children">[];
}

const CITIZEN_NAV: NavItem[] = [
  { label: "Dashboard", icon: <LayoutDashboard size={17} />, path: "/citizen/dashboard" },
  { label: "New Complaint", icon: <PlusCircle size={17} />, path: "/citizen/complaints/new" },
  {
    label: "My Complaints", icon: <ClipboardList size={17} />, path: "/citizen/complaints",
    children: [
      { label: "Complaint History", icon: <History size={15} />, path: "/citizen/complaints/history" },
      { label: "Track Status", icon: <Search size={15} />, path: "/citizen/complaints/status" },
    ],
  },
  { label: "Scam Checker", icon: <Shield size={17} />, path: "/citizen/scam-checker" },
  { label: "Counterfeit Scan", icon: <Banknote size={17} />, path: "/citizen/counterfeit" },
  { label: "Safety Tips", icon: <Lightbulb size={17} />, path: "/citizen/safety-tips" },
  { label: "Emergency Help", icon: <Phone size={17} />, path: "/citizen/emergency" },
  { label: "AI Assistant", icon: <MessageSquare size={17} />, path: "/chatbot" },
  { label: "Notifications", icon: <Bell size={17} />, path: "/citizen/notifications" },
  { label: "Profile", icon: <User size={17} />, path: "/citizen/profile" },
  { label: "Settings", icon: <Settings size={17} />, path: "/citizen/settings" },
];

const POLICE_NAV: NavItem[] = [
  { label: "Dashboard", icon: <LayoutDashboard size={17} />, path: "/dashboard/police" },
  { label: "All Cases", icon: <FileText size={17} />, path: "/dashboard/police/cases" },
  { label: "Live Alerts", icon: <AlertTriangle size={17} />, path: "/dashboard/police/alerts" },
  { label: "AI Investigation", icon: <Brain size={17} />, path: "/dashboard/police/ai-investigation" },
  { label: "AI Orchestrator", icon: <Cpu size={17} />, path: "/dashboard/police/orchestrator" },
  { label: "Fraud Graph", icon: <Share2 size={17} />, path: "/dashboard/police/fraud-graph" },
  { label: "Heatmap", icon: <Map size={17} />, path: "/dashboard/police/heatmap" },
  { label: "Counterfeit Cases", icon: <Banknote size={17} />, path: "/dashboard/police/counterfeit" },
  { label: "Evidence Reports", icon: <ClipboardList size={17} />, path: "/dashboard/police/reports" },
  { label: "Predictions", icon: <TrendingUp size={17} />, path: "/dashboard/police/prediction" },
  { label: "Officer Analytics", icon: <BarChart3 size={17} />, path: "/dashboard/police/officers" },
  { label: "Notifications", icon: <Bell size={17} />, path: "/dashboard/police/notifications" },
  { label: "Settings", icon: <Settings size={17} />, path: "/dashboard/police/settings" },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", icon: <LayoutDashboard size={17} />, path: "/dashboard/admin" },
  { label: "National Analytics", icon: <BarChart3 size={17} />, path: "/dashboard/admin/analytics" },
  { label: "Threat Center", icon: <AlertTriangle size={17} />, path: "/dashboard/admin/threats" },
  { label: "Fraud Networks", icon: <Share2 size={17} />, path: "/dashboard/admin/fraud-networks" },
  { label: "Predictions", icon: <TrendingUp size={17} />, path: "/dashboard/admin/predictions" },
  { label: "Users", icon: <Users size={17} />, path: "/dashboard/admin/users" },
  { label: "Roles", icon: <Shield size={17} />, path: "/dashboard/admin/roles" },
  { label: "Departments", icon: <Building2 size={17} />, path: "/dashboard/admin/departments" },
  { label: "Audit Logs", icon: <History size={17} />, path: "/dashboard/admin/audit-logs" },
  { label: "AI Models", icon: <Brain size={17} />, path: "/dashboard/admin/ai-models" },
  { label: "System Health", icon: <Server size={17} />, path: "/dashboard/admin/system-health" },
  { label: "Reports", icon: <ClipboardList size={17} />, path: "/dashboard/admin/reports" },
  { label: "Settings", icon: <Settings size={17} />, path: "/dashboard/admin/settings" },
];

// Expandable nav group
const NavGroup = ({
  item, collapsed,
}: { item: NavItem; collapsed: boolean }) => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200"
      >
        <span className="flex-shrink-0">{item.icon}</span>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm font-medium flex-1 text-left whitespace-nowrap"
            >
              {item.label}
            </motion.span>
          )}
        </AnimatePresence>
        {!collapsed && (
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={13} className="text-slate-600" />
          </motion.div>
        )}
      </button>

      <AnimatePresence>
        {open && !collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="ml-7 mt-1 space-y-0.5 overflow-hidden"
          >
            {item.children?.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all ${
                    isActive ? "text-accent-cyan bg-accent-cyan/10" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                  }`
                }
              >
                {child.icon}
                {child.label}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems =
    user?.role === "Citizen" ? CITIZEN_NAV :
    (user?.role === "Admin" || user?.role === "Super Admin") ? ADMIN_NAV :
    POLICE_NAV;

  const roleGradient =
    user?.role === "Citizen"
      ? "from-green-400/30 to-accent-blue/30"
      : user?.role === "Admin"
      ? "from-accent-purple/30 to-red-400/30"
      : "from-accent-cyan/30 to-accent-blue/30";

  const roleColor =
    user?.role === "Citizen" ? "text-green-400" :
    user?.role === "Admin" ? "text-accent-purple" :
    "text-accent-cyan";

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 236 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="relative flex flex-col h-screen bg-[#060D1A] border-r border-white/5 overflow-hidden z-40 flex-shrink-0"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-[18px] border-b border-white/5 flex-shrink-0">
        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${roleGradient} border border-white/10 flex items-center justify-center flex-shrink-0`}>
          <Shield size={16} className={roleColor} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <p className="font-heading font-bold text-white text-xs leading-tight">Raksha Shield</p>
              <p className={`text-[9px] font-semibold tracking-widest uppercase ${roleColor} opacity-70`}>
                {user?.role === "Citizen" ? "Citizen Portal" : user?.role === "Admin" ? "Admin Center" : "Command Center"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[22px] w-6 h-6 bg-[#0F1B30] border border-white/10 rounded-full flex items-center justify-center text-slate-500 hover:text-accent-cyan transition-colors z-50"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={11} /> : <ChevronLeft size={11} />}
      </button>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2 scrollbar-thin" aria-label="Main navigation">
        {navItems.map((item) =>
          item.children ? (
            <NavGroup key={item.path} item={item} collapsed={collapsed} />
          ) : (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${isActive
                  ? "bg-accent-cyan/8 text-accent-cyan border border-accent-cyan/15"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`
              }
              aria-current={undefined}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-sm font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {/* Tooltip on collapsed */}
              {collapsed && (
                <div className="absolute left-14 bg-[#0F1B30] border border-white/10 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </NavLink>
          )
        )}
      </nav>

      {/* Divider */}
      <div className="mx-3 border-t border-white/5 mb-2" />

      {/* User Profile */}
      <div className="px-2 pb-4 flex-shrink-0">
        {collapsed ? (
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500/10 to-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto hover:bg-red-500/30 hover:border-red-500/50 transition-all group relative"
            aria-label="Sign out"
          >
            <LogOut size={14} className="text-red-400 group-hover:scale-110 transition-transform" />
            <div className="absolute left-14 bg-[#0F1B30] border border-white/10 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              Sign Out
            </div>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-white/3 border border-white/5">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${roleGradient} border border-white/10 flex items-center justify-center flex-shrink-0`}>
              <User size={14} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name ?? "User"}</p>
              <p className={`text-[10px] ${roleColor} truncate`}>{user?.role}</p>
            </div>
            <button
              onClick={() => { logout(); navigate("/login"); }}
              className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-400/10 transition-colors flex-shrink-0"
              aria-label="Sign out"
            >
              <LogOut size={13} />
            </button>
          </div>
        )}
      </div>
    </motion.aside>
  );
};

export default Sidebar;
