/**
 * MapToolbar.tsx
 * Bottom float toolbar selector for GIS map overlays.
 * Controls layers (Heatmap, Satellite, Resources) and zoom actions.
 */
import { Layers, ZoomIn, ZoomOut, Compass, Shield, Maximize2 } from "lucide-react";

interface MapToolbarProps {
  onLayerChange?: (layer: "dark" | "satellite" | "streets") => void;
  activeLayer?: string;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

export const MapToolbar = ({ onLayerChange, activeLayer = "dark", onZoomIn, onZoomOut }: MapToolbarProps) => {
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#060D1A]/90 backdrop-blur-xl border border-white/8 rounded-2xl px-4 py-2.5 flex items-center gap-3.5 z-[1000] shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      {/* Zoom */}
      <div className="flex items-center gap-1.5 border-r border-white/5 pr-3.5">
        <button onClick={onZoomIn} className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white" title="Zoom In" aria-label="Zoom In">
          <ZoomIn size={14} />
        </button>
        <button onClick={onZoomOut} className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white" title="Zoom Out" aria-label="Zoom Out">
          <ZoomOut size={14} />
        </button>
      </div>

      {/* Layers */}
      <div className="flex items-center gap-2">
        {[
          { key: "dark", label: "Dark theme" },
          { key: "satellite", label: "Satellite" },
          { key: "streets", label: "Streets" },
        ].map(lay => (
          <button
            key={lay.key}
            onClick={() => onLayerChange?.(lay.key as any)}
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg transition-all ${
              activeLayer === lay.key
                ? "bg-accent-cyan/15 border border-accent-cyan/20 text-accent-cyan"
                : "border border-white/5 text-slate-500 hover:text-slate-300"
            }`}
          >
            {lay.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MapToolbar;
