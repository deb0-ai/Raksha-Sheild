/**
 * Dashboard.tsx — Evidence Dashboard redirect
 */
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EvidenceVault from "./EvidenceVault";

const EvidenceDashboard = () => {
  return (
    <EvidenceVault />
  );
};

export default EvidenceDashboard;
