/**
 * Register.tsx — Raksha Shield
 * Multi-step registration: Step 1 = Personal Info, Step 2 = Security.
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye, EyeOff, Shield, User, Mail, Phone, Lock,
  UserCheck, ChevronRight, ChevronLeft, CheckCircle
} from "lucide-react";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import PasswordStrengthMeter from "@/components/auth/PasswordStrengthMeter";
import ErrorDialog from "@/components/auth/ErrorDialog";
import LoadingOverlay from "@/components/auth/LoadingOverlay";
import { registerUser } from "@/services/authService";
import { extractErrorMessage } from "@/utils/error";

// ─── Schema ───────────────────────────────────────────────────────────────────
const step1Schema = z.object({
  full_name: z
    .string()
    .min(1, "Full name is required")
    .min(3, "Name must be at least 3 characters")
    .max(80, "Name too long"),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^[+]?[0-9\s\-()]{10,15}$/, "Enter a valid phone number"),
  role: z.enum(["Citizen", "Police"], {
    required_error: "Select an account type",
  }),
});

const step2Schema = z
  .object({
    password: z
      .string()
      .min(1, "Password is required")
      .min(6, "Password must be at least 6 characters"),
    confirm_password: z.string().min(1, "Please confirm your password"),
    accept_terms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms to continue" }),
    }),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type Step1Form = z.infer<typeof step1Schema>;
type Step2Form = z.infer<typeof step2Schema>;

// ─── Role Card ────────────────────────────────────────────────────────────────
const RoleCard = ({
  value, label, description, icon, selected, onClick,
}: {
  value: string; label: string; description: string;
  icon: React.ReactNode; selected: boolean; onClick: () => void;
}) => (
  <motion.button
    type="button"
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`
      flex items-start gap-3 p-4 rounded-2xl border-2 text-left w-full transition-all
      ${selected
        ? "border-accent-cyan bg-accent-cyan/5"
        : "border-white/10 hover:border-white/20 bg-white/3"
      }
    `}
  >
    <div className={`p-2 rounded-xl flex-shrink-0 mt-0.5 ${selected ? "bg-accent-cyan/15" : "bg-white/5"}`}>
      {icon}
    </div>
    <div>
      <div className="flex items-center gap-2">
        <p className="font-heading font-semibold text-white text-sm">{label}</p>
        {selected && <CheckCircle size={13} className="text-accent-cyan" />}
      </div>
      <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{description}</p>
    </div>
  </motion.button>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [step1Data, setStep1Data] = useState<Step1Form | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [watchedPassword, setWatchedPassword] = useState("");

  const form1 = useForm<Step1Form>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Form>({ resolver: zodResolver(step2Schema) });

  const onStep1 = form1.handleSubmit((data) => {
    setStep1Data(data);
    setStep(2);
  });

  const onStep2 = form2.handleSubmit(async (data) => {
    if (!step1Data) return;
    setLoading(true);
    setError(null);
    try {
      await registerUser({
        full_name: step1Data.full_name,
        email: step1Data.email,
        phone: step1Data.phone,
        role: step1Data.role,
        password: data.password,
        confirm_password: data.confirm_password,
      });
      navigate("/verify-email", {
        state: { email: step1Data.email, from: "register" },
      });
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, "Registration failed. Please try again.");
      setError(msg);
    } finally {
      setLoading(false);
    }
  });

  const selectedRole = form1.watch("role");

  return (
    <AuthLayout
      variant="blue"
      tagline="Join thousands of officers and citizens protecting India from cyber fraud."
    >
      <div className="space-y-4">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-2">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <motion.div
                animate={{
                  background: step >= s
                    ? "linear-gradient(135deg, #00F0FF, #0066FF)"
                    : "rgba(255,255,255,0.08)",
                  scale: step === s ? 1.15 : 1,
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-heading font-bold text-[#081120]"
              >
                {step > s ? <CheckCircle size={14} className="text-[#081120]" /> : s}
              </motion.div>
              {s < 2 && (
                <div className={`w-10 h-px ${step > s ? "bg-accent-cyan" : "bg-white/10"} transition-colors`} />
              )}
            </div>
          ))}
        </div>

        <AuthCard className="relative overflow-hidden">
          <LoadingOverlay visible={loading} message="Creating account..." />

          {/* Header */}
          <div className="text-center mb-7">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 border border-accent-blue/20 flex items-center justify-center mx-auto mb-3">
              {step === 1 ? (
                <User size={22} className="text-accent-blue" />
              ) : (
                <Lock size={22} className="text-accent-purple" />
              )}
            </div>
            <h1 className="font-heading font-bold text-xl text-white mb-1">
              {step === 1 ? "Create Your Account" : "Secure Your Account"}
            </h1>
            <p className="text-slate-400 text-xs">
              Step {step} of 2 — {step === 1 ? "Personal Information" : "Security Setup"}
            </p>
          </div>

          <ErrorDialog
            visible={!!error}
            title="Registration Error"
            message={error ?? ""}
            onClose={() => setError(null)}
          />
          {error && <div className="mb-4" />}

          {/* ── STEP 1 ── */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={onStep1}
                className="space-y-4"
                noValidate
              >
                {/* Full Name */}
                <div className="space-y-2">
                  <label htmlFor="full_name" className="text-sm text-slate-300 font-medium block">Full Name</label>
                  <div className="relative group">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent-blue transition-colors pointer-events-none" />
                    <input
                      id="full_name"
                      type="text"
                      placeholder="Arjun Sharma"
                      aria-invalid={!!form1.formState.errors.full_name}
                      {...form1.register("full_name")}
                      className={`w-full bg-white/5 border rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${form1.formState.errors.full_name ? "border-red-500/50" : "border-white/10 focus:border-accent-blue/50"}`}
                    />
                  </div>
                  {form1.formState.errors.full_name && (
                    <p className="text-red-400 text-xs">{form1.formState.errors.full_name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label htmlFor="reg_email" className="text-sm text-slate-300 font-medium block">Email Address</label>
                  <div className="relative group">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent-blue transition-colors pointer-events-none" />
                    <input
                      id="reg_email"
                      type="email"
                      placeholder="you@example.com"
                      {...form1.register("email")}
                      className={`w-full bg-white/5 border rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${form1.formState.errors.email ? "border-red-500/50" : "border-white/10 focus:border-accent-blue/50"}`}
                    />
                  </div>
                  {form1.formState.errors.email && (
                    <p className="text-red-400 text-xs">{form1.formState.errors.email.message}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm text-slate-300 font-medium block">Phone Number</label>
                  <div className="relative group">
                    <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent-blue transition-colors pointer-events-none" />
                    <input
                      id="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      {...form1.register("phone")}
                      className={`w-full bg-white/5 border rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${form1.formState.errors.phone ? "border-red-500/50" : "border-white/10 focus:border-accent-blue/50"}`}
                    />
                  </div>
                  {form1.formState.errors.phone && (
                    <p className="text-red-400 text-xs">{form1.formState.errors.phone.message}</p>
                  )}
                </div>

                {/* Role Selection */}
                <div className="space-y-2">
                  <label className="text-sm text-slate-300 font-medium block">Account Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <RoleCard
                      value="Citizen"
                      label="Citizen"
                      description="Report cyber fraud incidents"
                      icon={<User size={16} className={selectedRole === "Citizen" ? "text-accent-cyan" : "text-slate-400"} />}
                      selected={selectedRole === "Citizen"}
                      onClick={() => form1.setValue("role", "Citizen", { shouldValidate: true })}
                    />
                    <RoleCard
                      value="Police"
                      label="Officer"
                      description="Investigate reported cases"
                      icon={<Shield size={16} className={selectedRole === "Police" ? "text-accent-cyan" : "text-slate-400"} />}
                      selected={selectedRole === "Police"}
                      onClick={() => form1.setValue("role", "Police", { shouldValidate: true })}
                    />
                  </div>
                  {form1.formState.errors.role && (
                    <p className="text-red-400 text-xs">{form1.formState.errors.role.message}</p>
                  )}
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-accent-blue to-accent-purple text-white font-heading font-bold py-3.5 rounded-xl text-sm mt-2"
                >
                  Continue
                  <ChevronRight size={16} />
                </motion.button>
              </motion.form>
            )}

            {/* ── STEP 2 ── */}
            {step === 2 && (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={onStep2}
                className="space-y-4"
                noValidate
              >
                {/* Password */}
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm text-slate-300 font-medium block">Create Password</label>
                  <div className="relative group">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent-purple transition-colors pointer-events-none" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      {...form2.register("password", {
                        onChange: (e) => setWatchedPassword(e.target.value),
                      })}
                      className={`w-full bg-white/5 border rounded-xl pl-10 pr-12 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${form2.formState.errors.password ? "border-red-500/50" : "border-white/10 focus:border-accent-purple/50"}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {form2.formState.errors.password && (
                    <p className="text-red-400 text-xs">{form2.formState.errors.password.message}</p>
                  )}
                  <PasswordStrengthMeter password={watchedPassword} />
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <label htmlFor="confirm_password" className="text-sm text-slate-300 font-medium block">Confirm Password</label>
                  <div className="relative group">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    <input
                      id="confirm_password"
                      type="password"
                      placeholder="Re-enter your password"
                      {...form2.register("confirm_password")}
                      className={`w-full bg-white/5 border rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${form2.formState.errors.confirm_password ? "border-red-500/50" : "border-white/10 focus:border-accent-purple/50"}`}
                    />
                  </div>
                  {form2.formState.errors.confirm_password && (
                    <p className="text-red-400 text-xs">{form2.formState.errors.confirm_password.message}</p>
                  )}
                </div>

                {/* Terms */}
                <div className="space-y-1">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      {...form2.register("accept_terms")}
                      className="mt-0.5 w-4 h-4 accent-accent-cyan rounded cursor-pointer"
                    />
                    <span className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                      I agree to the{" "}
                      <a href="#" className="text-accent-cyan hover:underline">Terms of Service</a>
                      {" "}and{" "}
                      <a href="#" className="text-accent-cyan hover:underline">Privacy Policy</a>
                    </span>
                  </label>
                  {form2.formState.errors.accept_terms && (
                    <p className="text-red-400 text-xs pl-7">{form2.formState.errors.accept_terms.message}</p>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1 px-4 py-3.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 text-sm transition-all"
                  >
                    <ChevronLeft size={15} />
                    Back
                  </button>
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-accent-blue to-accent-purple text-white font-heading font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserCheck size={16} />
                        Create Account
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Login link */}
          <p className="text-center text-slate-500 text-sm mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-accent-cyan hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </AuthCard>
      </div>
    </AuthLayout>
  );
};

export default Register;
