/**
 * Dashboard.tsx — Citizen Portal
 * Main Citizen Dashboard. Assembles all widgets.
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import WelcomeHero from "@/components/citizen/WelcomeHero";
import StatisticsCards from "@/components/citizen/StatisticsCards";
import QuickActionCards from "@/components/citizen/QuickActionCards";
import RecentActivity from "@/components/citizen/RecentActivity";
import SafetyScoreCard from "@/components/citizen/SafetyScoreCard";
import RiskAlertCard from "@/components/citizen/RiskAlertCard";
import CyberNewsCard from "@/components/citizen/CyberNewsCard";
import EmergencyContactCard from "@/components/citizen/EmergencyContactCard";
import { useDashboardStats, useMyComplaints } from "@/hooks/useCitizenData";

const CitizenDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: complaintsData, isLoading: complaintsLoading, refetch } = useMyComplaints(1);

  return (
    <DashboardLayout
      title="Citizen Portal"
      breadcrumbs={[{ label: "Home" }, { label: "Dashboard" }]}
    >
      <div className="p-6 space-y-6 max-w-screen-2xl mx-auto">
        {/* Welcome Hero */}
        <WelcomeHero safetyScore={stats?.safety_score ?? 85} />

        {/* Statistics Row */}
        <StatisticsCards stats={stats} loading={statsLoading} />

        {/* Quick Actions */}
        <QuickActionCards />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left: Recent Complaints (2/3 width) */}
          <div className="xl:col-span-2 space-y-6">
            <RecentActivity
              complaints={complaintsData?.items}
              loading={complaintsLoading}
              onRetry={() => refetch()}
            />
            <CyberNewsCard />
          </div>

          {/* Right: Sidebar widgets (1/3 width) */}
          <div className="space-y-5">
            <SafetyScoreCard score={stats?.safety_score ?? 85} loading={statsLoading} />
            <RiskAlertCard />
            <EmergencyContactCard />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CitizenDashboard;
