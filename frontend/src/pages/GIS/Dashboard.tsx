/**
 * Dashboard.tsx — GIS Dashboard redirect
 */
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import NationalHeatmap from "./NationalHeatmap";

const GISDashboard = () => {
  return (
    <NationalHeatmap />
  );
};

export default GISDashboard;
