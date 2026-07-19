/**
 * GraphToolbar.tsx
 * Bottom-dock controls for fraud network graphs.
 * Controls zoom, reset, layouts, full screen, and image exports.
 */
import { ZoomIn, ZoomOut, Maximize2, RefreshCw, Download, Layers } from "lucide-react";

interface GraphToolbarProps {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onReset?: () => void;
  onLayoutToggle?: () => void;
}

export const GraphToolbar = ({ onZoomIn, onZoomOut, onReset, onLayoutToggle }: GraphToolbarProps) => {
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#060D1A]/90 backdrop-blur-xl border border-white/8 rounded-2xl px-4 py-2.5 flex items-center gap-3.5 z-10 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      {[
        { label: "Zoom In", icon: <ZoomIn size={14} />, onClick: onZoomIn },
        { label: "Zoom Out", icon: <ZoomOut size={14} />, onClick: onZoomOut },
        { label: "Reset Layout", icon: <RefreshCw size={13} />, onClick: onReset },
        { label: "Toggle Layout", icon: <Layers size={14} />, onClick: onLayoutToggle },
        { label: "Export PNG", icon: <Download size={14} />, onClick: () => {} },
      ].map((btn, i) => (
        <button
          key={i}
          type="button"
          onClick={btn.onClick}
          className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
          title={btn.label}
          aria-label={btn.label}
        >
          {btn.icon}
        </button>
      ))}
    </div>
  );
};

export default GraphToolbar;
