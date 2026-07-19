/**
 * Dashboard.tsx — AI Copilot dashboard redirect
 */
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PoliceAssistant from "./PoliceAssistant";

const CopilotDashboard = () => {
  return (
    <PoliceAssistant />
  );
};

export default CopilotDashboard;
