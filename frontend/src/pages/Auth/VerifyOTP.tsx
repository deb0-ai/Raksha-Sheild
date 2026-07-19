/**
 * VerifyOTP.tsx — Raksha Shield
 * 6-digit OTP verification with countdown timer and resend capability.
 * Handles both password_reset and email_verification flows.
 */
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { KeyRound, RefreshCw, Mail } from "lucide-react";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import OTPInput from "@/components/auth/OTPInput";
import ErrorDialog from "@/components/auth/ErrorDialog";
import SuccessDialog from "@/components/auth/SuccessDialog";
import LoadingOverlay from "@/components/auth/LoadingOverlay";
import { verifyOTP, resendOTP } from "@/services/authService";
import { extractErrorMessage } from "@/utils/error";

const OTP_EXPIRY_SECONDS = 600; // 10 minutes
const RESEND_COOLDOWN_SECONDS = 60;

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as {
    email?: string;
    purpose?: "password_reset" | "email_verification";
  };

  const email = state?.email ?? "";
  const purpose = state?.purpose ?? "password_reset";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  // Countdown timers
  const [expiryLeft, setExpiryLeft] = useState(OTP_EXPIRY_SECONDS);
  const [resendCooldown, setResendCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    const expiryTimer = setInterval(() => {
      setExpiryLeft((v) => Math.max(0, v - 1));
    }, 1000);
    return () => clearInterval(expiryTimer);
  }, []);

  useEffect(() => {
    if (resendCooldown === 0) return;
    const t = setInterval(() => {
      setResendCooldown((v) => Math.max(0, v - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, "0")}`;
  };

  const handleVerify = useCallback(async () => {
    if (otp.length !== 6) {
      setError("Please enter all 6 digits of the OTP.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await verifyOTP({ email, otp, purpose });
      if (res.verified) {
        setSuccess(true);
        if (purpose === "password_reset") {
          setTimeout(() => {
            navigate("/reset-password", {
              state: { email, reset_token: res.reset_token },
            });
          }, 1500);
        } else {
          setTimeout(() => navigate("/login"), 2000);
        }
      }
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, "Invalid or expired OTP. Please try again.");
      setError(msg);
      setOtp(""); // Clear input on error
    } finally {
      setLoading(false);
    }
  }, [otp, email, purpose, navigate]);

  // Auto-submit when all 6 digits entered
  useEffect(() => {
    if (otp.length === 6 && !loading && !success) {
      handleVerify();
    }
  }, [otp]);

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResendLoading(true);
    setError(null);
    try {
      await resendOTP(email, purpose);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setExpiryLeft(OTP_EXPIRY_SECONDS);
      setOtp("");
    } catch {
      setError("Failed to resend OTP. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  // If no email in state, redirect to forgot-password
  if (!email) {
    return (
      <div className="min-h-screen bg-[#081120] flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 text-sm mb-4">Session expired. Please restart.</p>
          <Link to="/forgot-password" className="text-accent-cyan hover:underline text-sm">
            Go to Forgot Password
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout
      variant="cyan"
      tagline="Enter the 6-digit code sent to your email to verify your identity."
    >
      <AuthCard className="relative overflow-hidden">
        <LoadingOverlay visible={loading} message="Verifying OTP..." />

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 border border-accent-cyan/20 flex items-center justify-center mx-auto mb-4">
            <KeyRound size={26} className="text-accent-cyan" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-white mb-2">
            Enter Verification Code
          </h1>
          {/* Email hint */}
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
            <Mail size={14} />
            <span>Code sent to</span>
            <span className="text-white font-medium">{email}</span>
          </div>
        </div>

        {/* Feedback */}
        <div className="space-y-3 mb-6">
          <ErrorDialog visible={!!error} title="Verification Error" message={error ?? ""} onClose={() => setError(null)} />
          <SuccessDialog
            visible={success}
            title="OTP Verified!"
            message={
              purpose === "password_reset"
                ? "Identity confirmed. Redirecting to reset password…"
                : "Email verified successfully! Redirecting to login…"
            }
          />
        </div>

        {!success && (
          <div className="space-y-8">
            {/* OTP Input */}
            <OTPInput
              value={otp}
              onChange={setOtp}
              disabled={loading || success || expiryLeft === 0}
              error={!!error}
              autoFocus
            />

            {/* Expiry countdown */}
            <div className="text-center">
              {expiryLeft > 0 ? (
                <p className="text-xs text-slate-500">
                  Code expires in{" "}
                  <span className={`font-mono font-bold ${expiryLeft < 60 ? "text-red-400" : "text-accent-cyan"}`}>
                    {formatTime(expiryLeft)}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-red-400 font-medium">
                  OTP expired. Please request a new one.
                </p>
              )}
            </div>

            {/* Verify button (manual fallback) */}
            <motion.button
              onClick={handleVerify}
              disabled={loading || otp.length < 6 || expiryLeft === 0}
              whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(0,240,255,0.25)" }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold py-3.5 rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-[#081120]/30 border-t-[#081120] rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound size={16} />
                  Verify Code
                </>
              )}
            </motion.button>

            {/* Resend */}
            <div className="text-center">
              <p className="text-slate-500 text-sm mb-2">Didn't receive the code?</p>
              <button
                onClick={handleResend}
                disabled={resendCooldown > 0 || resendLoading}
                className="flex items-center gap-2 mx-auto text-sm font-medium transition-colors disabled:cursor-not-allowed"
                style={{ color: resendCooldown > 0 ? "#475569" : "#00F0FF" }}
              >
                {resendLoading ? (
                  <div className="w-3 h-3 border-2 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin" />
                ) : (
                  <RefreshCw size={13} />
                )}
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend OTP"}
              </button>
            </div>
          </div>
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

export default VerifyOTP;
