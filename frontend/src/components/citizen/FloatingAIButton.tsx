import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bot } from "lucide-react";
import AIChatPanel from "@/components/copilot/AIChatPanel";

const FloatingAIButton = () => {
  const [showPanel, setShowPanel] = useState(false);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {/* Main button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setShowPanel(!showPanel)}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-accent-cyan to-accent-blue shadow-glow-cyan flex items-center justify-center"
          aria-label="Open AI assistant"
        >
          {/* Pulse rings */}
          {!showPanel && (
            <>
              <motion.div
                className="absolute inset-0 rounded-full bg-accent-cyan/30"
                animate={{ scale: [1, 1.5, 1.5], opacity: [0.6, 0, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 rounded-full bg-accent-cyan/20"
                animate={{ scale: [1, 1.8, 1.8], opacity: [0.4, 0, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
              />
            </>
          )}
          <AnimatePresence mode="wait">
            {showPanel ? (
              <motion.div key="x" initial={{ rotate: -90 }} animate={{ rotate: 0 }} exit={{ rotate: 90 }}>
                <X size={22} className="text-[#081120]" />
              </motion.div>
            ) : (
              <motion.div key="chat" initial={{ rotate: 90 }} animate={{ rotate: 0 }} exit={{ rotate: -90 }}>
                <Bot size={24} className="text-[#081120]" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
      
      {/* AI Chat Panel */}
      <AIChatPanel isOpen={showPanel} onClose={() => setShowPanel(false)} />
    </>
  );
};

export default FloatingAIButton;
