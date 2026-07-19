/**
 * VideoConference.tsx — Collaborative Video Call placeholder page
 */
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Video, VideoOff, Mic, MicOff, MonitorUp, PhoneOff } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const VideoConference = () => {
  const navigate = useNavigate();

  return (
    <DashboardLayout
      title="War Room Video"
      breadcrumbs={[{ label: "Incident Command" }, { label: "Video Call Session" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Back to room
        </button>

        <div className="glass-panel border border-white/8 bg-[#091526] rounded-3xl overflow-hidden aspect-video relative flex flex-col justify-between p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
          {/* Main call box */}
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan animate-pulse">
              <Video size={36} />
            </div>
            <div className="text-center">
              <h2 className="text-white font-heading font-bold text-lg">Active Incident Video Call</h2>
              <p className="text-slate-500 text-xs">Room ID: war-room-delhi-arrest · Participants: 3 active investigators</p>
            </div>
          </div>

          {/* Controls bar */}
          <div className="bg-[#060D1A]/95 border border-white/8 rounded-2xl px-5 py-3.5 flex justify-between items-center max-w-md mx-auto w-full text-xs">
            <div className="flex items-center gap-3">
              <button className="p-2 bg-white/4 border border-white/8 text-white rounded-xl hover:bg-white/6" aria-label="Toggle Mic">
                <Mic size={14} />
              </button>
              <button className="p-2 bg-white/4 border border-white/8 text-white rounded-xl hover:bg-white/6" aria-label="Toggle Video">
                <Video size={14} />
              </button>
              <button className="p-2 bg-white/4 border border-white/8 text-white rounded-xl hover:bg-white/6" aria-label="Share Screen">
                <MonitorUp size={14} />
              </button>
            </div>

            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 bg-red-500/15 border border-red-500/20 text-red-400 font-bold rounded-xl hover:bg-red-500/25 flex items-center gap-1.5 transition-colors"
            >
              <PhoneOff size={13} /> Disconnect
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default VideoConference;
