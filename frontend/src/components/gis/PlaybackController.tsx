/**
 * PlaybackController.tsx
 * Bottom slider controller to pause, play, step back/forward, and change velocity.
 */
import { Play, Pause, RotateCcw, FastForward, Rewind } from "lucide-react";
import { useState } from "react";

interface PlaybackControllerProps {
  onPlayToggle?: (playing: boolean) => void;
  onTimeChange?: (val: number) => void;
}

export const PlaybackController = ({ onPlayToggle, onTimeChange }: PlaybackControllerProps) => {
  const [playing, setPlaying] = useState(false);
  const [val, setVal] = useState(30);

  const toggle = () => {
    setPlaying(!playing);
    onPlayToggle?.(!playing);
  };

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-[#060D1A]/95 backdrop-blur-xl border border-white/8 rounded-2xl p-4.5 z-[1000] shadow-[0_4px_24px_rgba(0,0,0,0.4)] w-[450px] space-y-3">
      {/* Slider */}
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] text-slate-500 font-semibold uppercase">
          <span>Incident Playback Sequence</span>
          <span className="text-accent-cyan">Jan 18, 00:00 — Jan 18, 24:00</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={val}
          onChange={e => { setVal(Number(e.target.value)); onTimeChange?.(Number(e.target.value)); }}
          className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
        />
      </div>

      {/* Buttons */}
      <div className="flex justify-between items-center text-xs">
        <div className="flex items-center gap-3">
          <button className="text-slate-500 hover:text-white" aria-label="Rewind"><Rewind size={13} /></button>
          <button
            onClick={toggle}
            className="w-7 h-7 rounded-full bg-accent-cyan text-[#081120] flex items-center justify-center font-bold hover:scale-105 transition-transform"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
          </button>
          <button className="text-slate-500 hover:text-white" aria-label="Fast forward"><FastForward size={13} /></button>
        </div>

        <select className="bg-white/4 border border-white/8 rounded-xl px-2.5 py-1 text-slate-400 text-[10px] focus:outline-none">
          <option value="1" className="bg-[#081120]">1x Speed</option>
          <option value="2" className="bg-[#081120]">2x Speed</option>
          <option value="4" className="bg-[#081120]">4x Speed</option>
        </select>
      </div>
    </div>
  );
};

export default PlaybackController;
