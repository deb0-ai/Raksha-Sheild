/**
 * ForgotPassword.tsx — Raksha Shield
 * Initiates the password reset flow by sending OTP to the user's email.
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, SendHorizonal, Shield } from "lucide-react";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import ErrorDialog from "@/components/auth/ErrorDialog";
import SuccessDialog from "@/components/auth/SuccessDialog";
import LoadingOverlay from "@/components/auth/LoadingOverlay";
import { forgotPassword } from "@/services/authService";
import { extractErrorMessage } from "@/utils/error";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
});
type FormData = z.infer<typeof schema>;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      await forgotPassword({ email: data.email });
      setSuccess(true);
      // Navigate to OTP page after short delay
      setTimeout(() => {
        navigate("/verify-otp", {
          state: { email: data.email, purpose: "password_reset" },
        });
      }, 2000);
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, "Failed to send reset email. Please try again.");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      variant="purple"
      tagline="We'll send a secure one-time password to your registered email address."
    >
      <AuthCard className="relative overflow-hidden">
        <LoadingOverlay visible={loading} message="Sending OTP..." />

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-purple/20 to-accent-blue/20 border border-accent-purple/20 flex items-center justify-center mx-auto mb-4">
            <Mail size={26} className="text-accent-purple" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-white mb-1">
            Forgot Password?
          </h1>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            Enter your registered email and we'll send a 6-digit OTP to reset your password.
          </p>
        </div>

        {/* Feedback */}
        <div className="space-y-3 mb-5">
          <ErrorDialog visible={!!error} title="Request Error" message={error ?? ""} onClose={() => setError(null)} />
          <SuccessDialog
            visible={success}
            title="OTP Sent Successfully"
            message={`A 6-digit code has been sent to ${getValues("email")}. Redirecting…`}
          />
        </div>

        {!success && (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="fp_email" className="text-sm text-slate-300 font-medium block">
                Registered Email Address
              </label>
              <div className="relative group">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-accent-purple transition-colors pointer-events-none"
                />
                <input
                  id="fp_email"
                  type="email"
                  placeholder="your@email.com"
                  disabled={loading}
                  {...register("email")}
                  className={`
                    w-full bg-white/5 border rounded-xl pl-10 pr-4 py-3 text-white
                    placeholder:text-slate-600 text-sm focus:outline-none focus:bg-white/8 transition-all
                    ${errors.email
                      ? "border-red-500/50"
                      : "border-white/10 focus:border-accent-purple/50 hover:border-white/20"
                    }
                  `}
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-xs">{errors.email.message}</p>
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
                  <SendHorizonal size={16} />
                  Send Reset OTP
                </>
              )}
            </motion.button>
          </form>
        )}

        {/* Info box */}
        <div className="mt-6 p-4 bg-accent-blue/5 border border-accent-blue/15 rounded-2xl">
          <div className="flex items-start gap-3">
            <Shield size={14} className="text-accent-blue mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-400 leading-relaxed">
              The OTP is valid for <span className="text-white font-medium">10 minutes</span>.
              Check your spam folder if you don't receive the email within 2 minutes.
            </p>
          </div>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          Remember your password?{" "}
          <Link to="/login" className="text-accent-cyan hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
};

export default ForgotPassword;
