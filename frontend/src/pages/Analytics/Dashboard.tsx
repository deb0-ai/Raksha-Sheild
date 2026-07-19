/**
 * Dashboard.tsx — BI Analytics redirect
 */
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ExecutiveOverview from "./ExecutiveOverview";

const AnalyticsDashboard = () => {
  return (
    <ExecutiveOverview />
  );
};

export default AnalyticsDashboard;
