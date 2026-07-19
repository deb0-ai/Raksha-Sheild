/**
 * AuthCard.tsx
 * Glassmorphism card wrapper for auth forms.
 */
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

interface AuthCardProps {
  children: React.ReactNode;
  className?: string;
}

export const AuthCard = ({ children, className }: AuthCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 24, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className={cn(
      "glass-panel rounded-3xl p-8 border border-white/8 shadow-2xl shadow-black/40",
      className
    )}
  >
    {children}
  </motion.div>
);

export default AuthCard;
