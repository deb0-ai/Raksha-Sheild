/**
 * Login.tsx — RAKSHA SHIELD Command Center Authentication
 * Simple, robust glassmorphic dark interface with role-based demo accounts.
 */
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, LogIn, Shield, Mail, Lock } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { loginUser } from "@/services/authService";
import { useToast } from "@/context/ToastContext";
import { extractErrorMessage } from "@/utils/error";
import CyberBackground3D from "@/components/CyberBackground3D";

// ─── Validation Schema ────────────────────────────────────────────────────────
const loginSchema = z.object({
  role: z.enum(["Citizen", "Police", "Admin"], {
    required_error: "Role selection is required",
  }),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});
type LoginForm = z.infer<typeof loginSchema>;

// Demo credentials
const DEMO_ACCOUNTS = {
  Citizen: { email: "citizen@raksha.ai", password: "123456" },
  Police: { email: "police@raksha.ai", password: "123456" },
  Admin: { email: "admin@raksha.ai", password: "123456" },
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string })?.from ?? null;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      role: "Police",
      email: DEMO_ACCOUNTS.Police.email,
      password: DEMO_ACCOUNTS.Police.password,
    },
  });

  // Pre-fill fields whenever the role changes
  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const role = event.target.value as "Citizen" | "Police" | "Admin";
    setValue("role", role);
    setValue("email", DEMO_ACCOUNTS[role].email);
    setValue("password", DEMO_ACCOUNTS[role].password);
    showToast(`Loaded pre-configured credentials for ${role === "Police" ? "Police Officer" : role === "Admin" ? "Administrator" : "Citizen"}`, "info");
  };

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const res = await loginUser({
        email: data.email,
        password: data.password,
      });

      login(
        res.access_token,
        res.refresh_token,
        {
          id: res.user.id,
          name: res.user.full_name,
          email: res.user.email,
          phone: res.user.phone,
          role: res.user.role,
          is_verified: res.user.is_verified,
          avatar_url: res.user.avatar_url,
        },
        rememberMe
      );

      showToast(`Welcome back, ${res.user.full_name}! Authorization successful.`, "success");

      // Redirect depending on user role
      const dest =
        from ??
        (res.user.role === "Citizen"
          ? "/citizen/dashboard"
          : res.user.role === "Admin"
          ? "/dashboard/admin"
          : "/dashboard/police");
      
      navigate(dest, { replace: true });
    } catch (err: any) {
      let msg = extractErrorMessage(err, "Invalid email or password.");
      if (err.message === "Network Error") {
        msg = "Server unavailable. Please verify the backend is online.";
      }
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#081120] flex items-center justify-center p-6 overflow-hidden select-none">
      {/* 3D Animated Cyber Background */}
      <CyberBackground3D />

      {/* Background Cyber Grid */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" style={{ zIndex: 1 }} />

      {/* Futuristic Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-cyan/5 rounded-full blur-[100px] pointer-events-none" style={{ zIndex: 1 }} />

      <div className="relative w-full max-w-md" style={{ zIndex: 2 }}>
        {/* Glassmorphic Auth Card */}
        <div className="glass-panel border border-white/8 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.3)] overflow-hidden relative">
          
          {/* Glowing top line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/30 to-transparent" />

          {/* Logo / Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 border border-accent-cyan/20 flex items-center justify-center mx-auto mb-4">
              <Shield size={26} className="text-accent-cyan" />
            </div>
            <h1 className="font-heading font-extrabold text-3xl tracking-wider text-white mb-2">
              RAKSHA SHIELD
            </h1>
            <p className="text-slate-400 text-xs font-heading font-medium tracking-tight">
              AI Powered Unified Fraud Intelligence Platform
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Role Dropdown */}
            <div className="space-y-2">
              <label htmlFor="role-select" className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                Select Domain Role
              </label>
              
              <select
                id="role-select"
                defaultValue="Police"
                onChange={handleRoleChange}
                style={{ backgroundColor: '#0a1828', color: '#ffffff', colorScheme: 'dark' }}
                className="w-full border border-white/10 rounded-xl px-4 py-3 text-sm transition-all focus:outline-none focus:border-accent-cyan/40 cursor-pointer appearance-none"
              >
                <option value="Police" style={{ backgroundColor: '#0a1828', color: '#ffffff' }}>Police Officer</option>
                <option value="Citizen" style={{ backgroundColor: '#0a1828', color: '#ffffff' }}>Citizen</option>
                <option value="Admin" style={{ backgroundColor: '#0a1828', color: '#ffffff' }}>Administrator</option>
              </select>
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  placeholder="name@domain.gov"
                  disabled={loading}
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  style={{ backgroundColor: '#0a1828', color: '#ffffff' }}
                  className={`w-full border rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none disabled:opacity-50 transition-all placeholder:text-slate-500 ${
                    errors.email ? "border-red-500/50" : "border-white/10 focus:border-accent-cyan/40"
                  }`}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-[10px] mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••"
                  disabled={loading}
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  style={{ backgroundColor: '#0a1828', color: '#ffffff' }}
                  className={`w-full border rounded-xl pl-11 pr-12 py-3 text-sm focus:outline-none disabled:opacity-50 transition-all placeholder:text-slate-500 font-mono ${
                    errors.password ? "border-red-500/50" : "border-white/10 focus:border-accent-cyan/40"
                  }`}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-[10px] mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/10 bg-white/5 text-accent-cyan focus:ring-0 focus:ring-offset-0 focus:outline-none"
                />
                <span>Remember session</span>
              </label>
              <button
                type="button"
                onClick={() => showToast("Password reset requests must be logged through your district administrator.", "warning")}
                className="text-accent-cyan hover:text-accent-cyan/80 transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue hover:opacity-90 active:scale-95 text-[#081120] font-heading font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <RefreshIcon />
              ) : (
                <>
                  <LogIn size={15} />
                  Authorize Access
                </>
              )}
            </button>
          </form>

          {/* Card Footer Warning */}
          <div className="mt-6 pt-5 border-t border-white/5 text-center">
            <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest block">
              🛡️ Secure Law Enforcement Protocol
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const RefreshIcon = () => (
  <div className="w-4 h-4 border-2 border-[#081120]/30 border-t-[#081120] rounded-full animate-spin" />
);

export default Login;
