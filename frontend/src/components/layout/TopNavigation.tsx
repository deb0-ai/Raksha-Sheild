import { Bell, Search, Sun, Moon, Shield } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

interface TopNavigationProps {
  title?: string;
  breadcrumbs?: { label: string; path?: string }[];
}

const TopNavigation = ({ title = "Command Center", breadcrumbs = [] }: TopNavigationProps) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const roleColor = {
    Admin: "text-accent-purple border-accent-purple/30 bg-accent-purple/10",
    Police: "text-accent-cyan border-accent-cyan/30 bg-accent-cyan/10",
    Citizen: "text-accent-blue border-accent-blue/30 bg-accent-blue/10",
  }[user?.role || "Citizen"] ?? "text-slate-400";

  return (
    <header className="h-16 bg-[#060D1A]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left: Title + Breadcrumbs */}
      <div className="flex flex-col justify-center">
        <h1 className="text-sm font-heading font-semibold text-white flex items-center gap-2">
          <Shield size={14} className="text-accent-cyan" />
          {title}
        </h1>
        {breadcrumbs.length > 0 && (
          <div className="flex items-center gap-1 mt-0.5">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span className="text-slate-600 text-xs">/</span>}
                <span className="text-xs text-slate-500">{crumb.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search size={14} className="absolute left-3 text-slate-500" />
          <input
            type="text"
            placeholder="Search cases, suspects..."
            className="bg-white/5 border border-white/8 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-accent-cyan/40 focus:bg-white/8 transition-all w-56"
          />
        </div>

        {/* Notification Bell */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2 rounded-xl bg-white/5 border border-white/8 text-slate-400 hover:text-white hover:border-accent-cyan/30 transition-all"
        >
          <Bell size={16} />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-threat-critical rounded-full flex items-center justify-center text-[9px] font-bold text-white">
            3
          </span>
        </motion.button>

        {/* Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-white/5 border border-white/8 text-slate-400 hover:text-white hover:border-accent-cyan/30 transition-all"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </motion.button>

        {/* Profile Dropdown */}
        {user && <ProfileDropdown user={user} roleColor={roleColor} />}
      </div>
    </header>
  );
};

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, LogOut, ChevronDown } from "lucide-react";

const ProfileDropdown = ({ user, roleColor }: { user: any; roleColor: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const initials = user.name ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "US";

  return (
    <div className="relative" ref={dropdownRef}>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 bg-white/3 hover:bg-white/5 border border-white/8 rounded-xl pl-2.5 pr-3 py-1.5 transition-all focus:outline-none"
      >
        {/* Simple initials/avatar circle */}
        <div className="w-6.5 h-6.5 rounded-lg bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 border border-accent-cyan/30 flex items-center justify-center text-[10px] font-bold text-accent-cyan font-heading">
          {initials}
        </div>
        <div className="text-left hidden md:block max-w-[100px]">
          <p className="text-xs font-semibold text-white truncate leading-tight">{user.name}</p>
          <p className="text-[9px] text-slate-500 font-medium truncate">{user.role}</p>
        </div>
        <ChevronDown size={12} className={`text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-56 glass-panel border border-white/8 rounded-2xl shadow-2xl p-4 z-50 text-xs text-slate-300"
          >
            {/* Header info */}
            <div className="flex items-center gap-3 border-b border-white/5 pb-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 border border-accent-cyan/30 flex items-center justify-center text-sm font-bold text-accent-cyan font-heading">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">{user.email}</p>
              </div>
            </div>

            {/* Badge role */}
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-semibold font-heading mb-3 w-fit ${roleColor}`}>
              <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {user.role}
            </div>

            {/* Menu options */}
            <div className="space-y-1">
              <button
                onClick={() => { setIsOpen(false); navigate(user.role === "Citizen" ? "/citizen/profile" : "/dashboard/police/settings"); }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all text-left"
              >
                <User size={13} className="text-slate-500" />
                <span>My Profile</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all text-left font-semibold"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopNavigation;
