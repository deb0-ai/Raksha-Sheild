/**
 * ErrorDialog.tsx
 * Animated error banner/dialog for auth flows.
 */
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X } from "lucide-react";

interface ErrorDialogProps {
  visible: boolean;
  title?: string;
  message: string;
  onClose?: () => void;
  mode?: "inline" | "modal";
}

export const ErrorDialog = ({
  visible,
  title = "Something Went Wrong",
  message,
  onClose,
  mode = "inline",
}: ErrorDialogProps) => {
  if (mode === "modal") {
    return (
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="glass-panel rounded-3xl p-8 max-w-sm w-full border border-red-500/20 text-center relative"
            >
              {onClose && (
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              )}
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-5">
                <AlertCircle size={30} className="text-red-400" />
              </div>
              <h3 className="font-heading font-bold text-white text-xl mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{message}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3.5"
          role="alert"
          aria-live="polite"
        >
          <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            {title && (
              <p className="text-red-400 text-sm font-semibold mb-0.5">{title}</p>
            )}
            <p className="text-red-400/80 text-xs leading-relaxed">{message}</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-red-400/60 hover:text-red-400 transition-colors flex-shrink-0"
              aria-label="Dismiss error"
            >
              <X size={14} />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ErrorDialog;
