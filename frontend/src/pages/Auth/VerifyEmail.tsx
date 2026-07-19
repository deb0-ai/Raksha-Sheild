/**
 * VerifyEmail.tsx — Raksha Shield
 * Shown after registration. User must verify email to activate account.
 * Also handles the token link from email (via ?token= query param).
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MailOpen, CheckCircle, Loader2, RefreshCw } from "lucide-react";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import ErrorDialog from "@/components/auth/ErrorDialog";
import { verifyEmail, resendOTP } from "@/services/authService";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const state = location.state as { email?: string };
  const email = state?.email ?? "";
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"pending" | "verifying" | "success" | "error">(
    token ? "verifying" : "pending"
  );
  const [error, setError] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Auto-verify if token present in URL
  useEffect(() => {
    if (!token) return;
    const doVerify = async () => {
      try {
        const res = await verifyEmail(token);
        if (res.verified) {
          setStatus("success");
          setTimeout(() => navigate("/login"), 3000);
        }
      } catch {
        setStatus("error");
        setError("This verification link is invalid or has expired. Please request a new one.");
      }
    };
    doVerify();
  }, [token]);

  useEffect(() => {
    if (resendCooldown === 0) return;
    const t = setInterval(() => setResendCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const handleResend = async () => {
    if (!email || resendCooldown > 0) return;
    setResendLoading(true);
    setError(null);
    try {
      await resendOTP(email, "email_verification");
      setResendCooldown(60);
    } catch {
      setError("Failed to resend. Please try again later.");
    } finally {
      setResendLoading(false);
    }
  };

  // ── Verifying token from URL ──
  if (token && status === "verifying") {
    return (
      <div className="min-h-screen bg-[#081120] flex items-center justify-center px-4">
        <div className="text-center glass-panel rounded-3xl p-10 max-w-sm w-full border border-white/8">
          <Loader2 size={40} className="text-accent-cyan mx-auto mb-4 animate-spin" />
          <h2 className="font-heading font-bold text-white text-lg mb-2">Verifying Email…</h2>
          <p className="text-slate-400 text-sm">Please wait while we confirm your identity.</p>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="min-h-screen bg-[#081120] flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center glass-panel rounded-3xl p-10 max-w-sm w-full border border-emerald-400/20"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-emerald-400" />
          </div>
          <h2 className="font-heading font-bold text-white text-xl mb-2">Email Verified!</h2>
          <p className="text-slate-400 text-sm mb-4">
            Your account is now active. Redirecting to sign in…
          </p>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-400"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 3, ease: "linear" }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Pending state (shown after registration) ──
  return (
    <AuthLayout variant="blue" tagline="Check your inbox for the verification link we just sent.">
      <AuthCard>
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-blue/20 to-accent-cyan/20 border border-accent-blue/20 flex items-center justify-center mx-auto mb-4"
          >
            <MailOpen size={28} className="text-accent-blue" />
          </motion.div>
          <h1 className="font-heading font-bold text-2xl text-white mb-2">
            Verify Your Email
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
            We've sent a verification link to{" "}
            {email && (
              <span className="text-white font-medium block mt-1">{email}</span>
            )}
          </p>
        </div>

        {/* Error */}
        <div className="mb-5">
          <ErrorDialog visible={!!error} title="Verification Error" message={error ?? ""} onClose={() => setError(null)} />
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-8">
          {[
            "Open the email we sent you",
            "Click the verification link",
            "Return here and sign in",
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center flex-shrink-0">
                <span className="text-accent-blue text-xs font-bold">{i + 1}</span>
              </div>
              <p className="text-slate-400 text-sm">{step}</p>
            </div>
          ))}
        </div>

        {/* Resend */}
        {email && (
          <div className="text-center space-y-3">
            <p className="text-slate-500 text-sm">Didn't receive the email?</p>
            <button
              onClick={handleResend}
              disabled={resendCooldown > 0 || resendLoading}
              className="flex items-center gap-2 mx-auto text-sm font-medium transition-colors disabled:cursor-not-allowed"
              style={{ color: resendCooldown > 0 ? "#475569" : "#00F0FF" }}
            >
              {resendLoading ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <RefreshCw size={13} />
              )}
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Email"}
            </button>
          </div>
        )}

        {/* OTP path */}
        <div className="mt-6 p-4 bg-accent-cyan/5 border border-accent-cyan/15 rounded-2xl text-center">
          <p className="text-xs text-slate-500">
            Prefer OTP verification?{" "}
            <Link
              to="/verify-otp"
              state={{ email, purpose: "email_verification" }}
              className="text-accent-cyan hover:underline"
            >
              Enter 6-digit code
            </Link>
          </p>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          <Link to="/login" className="text-accent-cyan hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
};

export default VerifyEmail;
