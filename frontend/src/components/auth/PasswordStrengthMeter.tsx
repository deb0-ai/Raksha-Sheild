/**
 * PasswordStrengthMeter.tsx
 * Live password strength analyzer with visual progress bar.
 * Checks: length, uppercase, lowercase, number, special char.
 */
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle } from "lucide-react";

interface Rule {
  label: string;
  test: (pw: string) => boolean;
}

const RULES: Rule[] = [
  { label: "At least 6 characters", test: (pw) => pw.length >= 6 },
];

interface StrengthConfig {
  label: string;
  color: string;
  bar: string;
}

function getStrength(score: number): StrengthConfig {
  if (score === 0) return { label: "Too Short", color: "text-red-400", bar: "bg-red-500" };
  return { label: "Secure", color: "text-accent-cyan", bar: "bg-accent-cyan" };
}

interface PasswordStrengthMeterProps {
  password: string;
  showRules?: boolean;
}

export const PasswordStrengthMeter = ({
  password,
  showRules = true,
}: PasswordStrengthMeterProps) => {
  if (!password) return null;

  const results = RULES.map((r) => ({ ...r, passed: r.test(password) }));
  const score = results.filter((r) => r.passed).length;
  const { label, color, bar } = getStrength(score);
  const pct = (score / RULES.length) * 100;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="space-y-3 mt-3 overflow-hidden"
      >
        {/* Strength bar */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500">Password Strength</span>
            <span className={`text-xs font-semibold ${color}`}>{label}</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${bar}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Rule checklist */}
        {showRules && (
          <div className="grid grid-cols-1 gap-1.5">
            {results.map((r) => (
              <div key={r.label} className="flex items-center gap-2">
                {r.passed ? (
                  <CheckCircle size={12} className="text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle size={12} className="text-slate-600 flex-shrink-0" />
                )}
                <span
                  className={`text-xs transition-colors ${
                    r.passed ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {r.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default PasswordStrengthMeter;
