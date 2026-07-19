/**
 * Unauthorized.tsx — Raksha Shield
 * Shown when a user tries to access a route they don't have permission for.
 */
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldOff, ArrowLeft, Home, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AnimatedBackground from "@/components/auth/AnimatedBackground";

const Unauthorized = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const getDashboard = () => {
    if (!user) return "/login";
    return user.role === "Citizen" ? "/dashboard/citizen" : "/dashboard/police";
  };

  return (
    <div className="min-h-screen bg-[#081120] flex items-center justify-center px-6 relative overflow-hidden">
      <AnimatedBackground variant="purple" />

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center max-w-lg"
      >
        {/* Icon */}
        <motion.div
          animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="w-20 h-20 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6"
        >
          <ShieldOff size={36} className="text-red-400" />
        </motion.div>

        {/* Code badge */}
        <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-1.5 mb-6">
          <span className="text-red-400 font-heading font-bold text-sm">403</span>
          <span className="text-red-400/60 text-xs">Access Denied</span>
        </div>

        <h1 className="font-heading font-bold text-3xl text-white mb-3">
          Unauthorized Access
        </h1>
        <p className="text-slate-400 text-base leading-relaxed mb-2">
          You don't have permission to view this section of the Raksha Shield Command Center.
        </p>
        {user && (
          <p className="text-slate-600 text-sm mb-8">
            Your current role is{" "}
            <span className="text-slate-400 font-medium">{user.role}</span>.
            This page requires elevated privileges.
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 glass-panel border border-white/10 hover:border-white/20 text-white font-heading font-semibold px-6 py-3 rounded-xl text-sm transition-all w-full sm:w-auto justify-center"
          >
            <ArrowLeft size={15} />
            Go Back
          </motion.button>

          {isAuthenticated ? (
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0,240,255,0.2)" }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(getDashboard())}
              className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-6 py-3 rounded-xl text-sm w-full sm:w-auto justify-center"
            >
              <Home size={15} />
              My Dashboard
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-6 py-3 rounded-xl text-sm w-full sm:w-auto justify-center"
            >
              <LogIn size={15} />
              Sign In
            </motion.button>
          )}
        </div>

        {/* Help text */}
        <p className="text-slate-600 text-xs mt-8">
          If you believe this is an error, contact your system administrator.
        </p>
      </motion.div>
    </div>
  );
};

export default Unauthorized;
