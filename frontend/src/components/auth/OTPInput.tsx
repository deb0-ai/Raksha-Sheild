/**
 * OTPInput.tsx
 * 6-digit OTP input with:
 * - Auto-focus management
 * - Paste support (splits across boxes)
 * - Backspace navigation
 * - Animated entrance
 * - Accessible labels
 */
import { useRef, useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
}

export const OTPInput = ({
  length = 6,
  value,
  onChange,
  disabled = false,
  error = false,
  autoFocus = true,
}: OTPInputProps) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  // Auto-focus first empty box
  useEffect(() => {
    if (autoFocus) {
      const firstEmpty = digits.findIndex((d) => d === "");
      const idx = firstEmpty === -1 ? length - 1 : firstEmpty;
      inputRefs.current[idx]?.focus();
    }
  }, [autoFocus]);

  const update = useCallback(
    (idx: number, char: string) => {
      const arr = [...digits];
      arr[idx] = char;
      onChange(arr.join(""));
    },
    [digits, onChange]
  );

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number
  ) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        update(idx, "");
      } else if (idx > 0) {
        inputRefs.current[idx - 1]?.focus();
        update(idx - 1, "");
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const char = e.target.value.replace(/\D/g, "").slice(-1);
    if (!char) return;
    update(idx, char);
    if (idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    onChange(pasted.padEnd(length, "").slice(0, length));
    // Focus last filled box
    const lastIdx = Math.min(pasted.length, length - 1);
    inputRefs.current[lastIdx]?.focus();
  };

  return (
    <div
      className="flex gap-3 justify-center"
      role="group"
      aria-label={`${length}-digit OTP input`}
    >
      {digits.map((digit, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
        >
          <input
            ref={(el) => { inputRefs.current[idx] = el; }}
            type="text"
            inputMode="numeric"
            pattern="\d*"
            maxLength={1}
            value={digit}
            disabled={disabled}
            aria-label={`OTP digit ${idx + 1}`}
            onChange={(e) => handleChange(e, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPaste={handlePaste}
            className={cn(
              "w-12 h-14 text-center text-xl font-heading font-bold rounded-2xl border-2 bg-white/5 text-white outline-none transition-all duration-200 select-none",
              "focus:scale-105 focus:border-accent-cyan focus:bg-white/8 focus:shadow-glow-cyan",
              error
                ? "border-red-500/60 bg-red-500/5"
                : digit
                ? "border-accent-cyan/50 bg-accent-cyan/5"
                : "border-white/10 hover:border-white/20",
              disabled && "opacity-40 cursor-not-allowed"
            )}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default OTPInput;
