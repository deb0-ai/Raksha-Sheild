/**
 * IncidentRoom.tsx — National Cyber Incident War Room console
 * Features LiveAlertBanner, online presence indicators, and live notes.
 */
import { useParams, useNavigate } from "react-router-dom";
import { Shield, RefreshCw, FolderSearch } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LiveAlertBanner from "@/components/warroom/LiveAlertBanner";
import PresenceIndicator from "@/components/warroom/PresenceIndicator";
import TeamCollaboration from "./TeamCollaboration";
import TaskBoard from "./TaskBoard";

const IncidentRoom = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <DashboardLayout
      title="Incident War Room"
      breadcrumbs={[{ label: "Incident Command" }, { label: "War Room console" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        {/* Header Alert Banner */}
        <LiveAlertBanner />

        <div className="flex flex-col lg:flex-row gap-5 items-start justify-between">
          <div className="flex-1">
            <h1 className="font-heading font-bold text-2xl text-white">Incident Command Center</h1>
            <p className="text-slate-500 text-sm mt-1">Real-time collaborative room. Communicate with investigators, map task items, and review feeds.</p>
          </div>
        </div>

        {/* Console layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Chats & Collaboration (8/12) */}
          <div className="lg:col-span-8 space-y-5">
            <TeamCollaboration />
            <TaskBoard />
          </div>

          {/* Sideboards presence (4/12) */}
          <div className="lg:col-span-4">
            <PresenceIndicator />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default IncidentRoom;
