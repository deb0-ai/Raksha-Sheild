/**
 * DemoModeControl.tsx
 * Floating demo controller overlay.
 * Enables one-click guided tour presentation modes, auto-populating alerts, and narrative walkthroughs.
 */
import { useState } from "react";
import { Play, RotateCcw, HelpCircle, Monitor } from "lucide-react";

export const DemoModeControl = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [open, setOpen] = useState(false);

  const steps = [
    { label: "Step 1: Citizen files complaint", desc: "Citizen submits fraud proof, uploads screenshot receipt." },
    { label: "Step 2: AI model processes nodes", desc: "BERT scanner extracts UPI suspect and tags risk level." },
    { label: "Step 3: Police dispatch reviews", desc: "Assigned officer initiates bank freeze order checklist." },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-[999] text-xs">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 bg-accent-cyan text-[#081120] font-bold px-3 py-2 rounded-xl shadow-[0_4px_16px_rgba(34,211,238,0.2)] hover:scale-105 transition-transform"
        >
          <Monitor size={13} /> Open Guided Tour
        </button>
      ) : (
        <div className="glass-panel border border-accent-cyan/20 bg-[#060D1A]/95 p-4.5 rounded-2xl w-72 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-white font-heading font-semibold flex items-center gap-1.5">
              <Monitor size={13} className="text-accent-cyan" /> Guided Demo Tour
            </span>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white">✕</button>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] text-accent-cyan font-bold uppercase tracking-wider">Active Presentation Phase</p>
            <p className="text-white font-semibold">{steps[activeStep].label}</p>
            <p className="text-slate-400 leading-relaxed text-[11px]">{steps[activeStep].desc}</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveStep(prev => (prev + 1) % steps.length)}
              className="flex-1 bg-accent-cyan text-[#081120] font-bold py-1.5 rounded-xl hover:bg-cyan-300 transition-colors flex items-center justify-center gap-1"
            >
              <Play size={11} /> Next step
            </button>
            <button
              onClick={() => setActiveStep(0)}
              className="px-3 bg-white/5 hover:bg-white/8 border border-white/8 text-slate-400 rounded-xl flex items-center justify-center"
              aria-label="Reset tour"
            >
              <RotateCcw size={11} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemoModeControl;
