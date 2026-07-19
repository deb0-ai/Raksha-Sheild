/**
 * ResetPassword.tsx — Raksha Shield
 * Final step: set new password using the reset_token from OTP verification.
 */
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import PasswordStrengthMeter from "@/components/auth/PasswordStrengthMeter";
import ErrorDialog from "@/components/auth/ErrorDialog";
import SuccessDialog from "@/components/auth/SuccessDialog";
import LoadingOverlay from "@/components/auth/LoadingOverlay";
import { resetPassword } from "@/services/authService";
import { extractErrorMessage } from "@/utils/error";

const schema = z
  .object({
    new_password: z
      .string()
      .min(8, "Min 8 characters")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[a-z]/, "Must contain a lowercase letter")
      .regex(/[0-9]/, "Must contain a number")
      .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
    confirm_password: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type FormData = z.infer<typeof schema>;

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: string; reset_token?: string };

  const email = state?.email ?? "";
  const resetToken = state?.reset_token ?? "";

  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [watchedPw, setWatchedPw] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Guard: if no reset token, redirect
  if (!email || !resetToken) {
    return (
      <div className="min-h-screen bg-[#081120] flex items-center justify-center px-4">
        <div className="text-center glass-panel rounded-3xl p-8 max-w-sm w-full border border-red-500/20">
          <ShieldCheck size={40} className="text-red-400 mx-auto mb-4" />
          <h2 className="font-heading font-bold text-white text-lg mb-2">Session Expired</h2>
          <p className="text-slate-400 text-sm mb-6">Your reset session is invalid or has expired.</p>
          <Link to="/forgot-password" className="text-accent-cyan hover:underline text-sm">
            Restart password reset →
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      await resetPassword({ email, reset_token: resetToken, new_password: data.new_password });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, "Failed to reset password. Please try again.");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const pwField = register("new_password", {
    onChange: (e) => setWatchedPw(e.target.value),
  });

  return (
    <AuthLayout
      variant="purple"
      tagline="Create a strong new password to secure your Raksha Shield account."
    >
      <AuthCard className="relative overflow-hidden">
        <LoadingOverlay visible={loading} message="Resetting password..." />

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-purple/20 to-accent-blue/20 border border-accent-purple/20 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={26} className="text-accent-purple" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-white mb-1">
            Reset Password
          </h1>
          <p className="text-slate-400 text-sm">
            Create a new strong password for{" "}
            <span className="text-white">{email}</span>
          </p>
        </div>

        {/* Feedback */}
        <div className="space-y-3 mb-5">
          <ErrorDialog visible={!!error} title="Reset Password Error" message={error ?? ""} onClose={() => setError(null)} />
          <SuccessDialog
            visible={success}
            title="Password Reset Successfully!"
            message="Your new password is active. Redirecting to sign in…"
          />
        </div>

        {!success && (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* New Password */}
            <div className="space-y-2">
              <label htmlFor="new_password" className="text-sm text-slate-300 font-medium block">
                New Password
              </label>
              <div className="relative group">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent-purple transition-colors pointer-events-none" />
                <input
                  id="new_password"
                  type={showPw ? "text" : "password"}
                  placeholder="Create a strong password"
                  disabled={loading}
                  {...pwField}
                  className={`w-full bg-white/5 border rounded-xl pl-10 pr-12 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${errors.new_password ? "border-red-500/50" : "border-white/10 focus:border-accent-purple/50"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.new_password && (
                <p className="text-red-400 text-xs">{errors.new_password.message}</p>
              )}
              <PasswordStrengthMeter password={watchedPw} />
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label htmlFor="confirm_pw" className="text-sm text-slate-300 font-medium block">
                Confirm Password
              </label>
              <div className="relative group">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  id="confirm_pw"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter new password"
                  disabled={loading}
                  {...register("confirm_password")}
                  className={`w-full bg-white/5 border rounded-xl pl-10 pr-12 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all ${errors.confirm_password ? "border-red-500/50" : "border-white/10 focus:border-accent-purple/50"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.confirm_password && (
                <p className="text-red-400 text-xs">{errors.confirm_password.message}</p>
              )}
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02, boxShadow: "0 0 20px rgba(153,51,255,0.3)" }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-accent-purple to-accent-blue text-white font-heading font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck size={16} />
                  Reset Password
                </>
              )}
            </motion.button>
          </form>
        )}

        <p className="text-center text-slate-500 text-sm mt-6">
          <Link to="/login" className="text-accent-cyan hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
};

export default ResetPassword;
