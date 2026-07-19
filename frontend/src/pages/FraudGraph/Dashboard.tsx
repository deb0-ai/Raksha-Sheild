/**
 * Dashboard.tsx — Fraud Graph intelligence dashboard
 */
import { useNavigate } from "react-router-dom";
import { Share2, Network, GitBranch, RefreshCw, Landmark } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import FraudClusters from "./FraudClusters";

const GraphDashboard = () => {
  return (
    <FraudClusters />
  );
};

export default GraphDashboard;
