/**
 * LoadingOverlay.tsx
 * Full-screen or card-level semi-transparent loading overlay.
 */
import { motion, AnimatePresence } from "framer-motion";
import { Shield } from "lucide-react";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  /** "fullscreen" covers entire viewport; "card" covers just the parent (relative positioned) */
  mode?: "fullscreen" | "card";
}

export const LoadingOverlay = ({
  visible,
  message = "Processing...",
  mode = "card",
}: LoadingOverlayProps) => {
  const isFullscreen = mode === "fullscreen";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`
            ${isFullscreen ? "fixed inset-0 z-[999]" : "absolute inset-0 z-20 rounded-3xl"}
            bg-[#081120]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4
          `}
        >
          {/* Animated shield icon */}
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-14 h-14 rounded-full border-2 border-transparent border-t-accent-cyan border-r-accent-blue"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield size={22} className="text-accent-cyan" />
            </div>
          </div>
          <p className="text-slate-300 text-sm font-medium">{message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingOverlay;
