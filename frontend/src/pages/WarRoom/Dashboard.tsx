/**
 * Dashboard.tsx — War Room redirect
 */
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import IncidentRoom from "./IncidentRoom";

const WarRoomDashboard = () => {
  return (
    <IncidentRoom />
  );
};

export default WarRoomDashboard;
