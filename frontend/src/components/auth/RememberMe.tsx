/**
 * RememberMe.tsx
 * Animated checkbox toggle for "Remember me" on the login page.
 */
import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface RememberMeProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  id?: string;
}

export const RememberMe = ({
  checked,
  onChange,
  id = "remember-me",
}: RememberMeProps) => (
  <label
    htmlFor={id}
    className="flex items-center gap-2.5 cursor-pointer group select-none"
  >
    <div className="relative">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
        aria-label="Remember me on this device"
      />
      <motion.div
        animate={{
          background: checked
            ? "linear-gradient(135deg, #00F0FF, #0066FF)"
            : "rgba(255,255,255,0.05)",
          borderColor: checked ? "#00F0FF" : "rgba(255,255,255,0.1)",
          scale: checked ? 1.05 : 1,
        }}
        transition={{ duration: 0.2 }}
        className="w-5 h-5 rounded-md border-2 flex items-center justify-center"
        onClick={() => onChange(!checked)}
      >
        <motion.div
          initial={false}
          animate={{ opacity: checked ? 1 : 0, scale: checked ? 1 : 0.4 }}
          transition={{ duration: 0.15 }}
        >
          <Check size={11} className="text-[#081120] font-bold" strokeWidth={3} />
        </motion.div>
      </motion.div>
    </div>
    <span className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
      Remember me for 30 days
    </span>
  </label>
);

export default RememberMe;
