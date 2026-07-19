/**
 * KPIDashboard.tsx — Key Performance Indicator Center
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPIWidget from "@/components/analytics/KPIWidget";

const KPIDashboard = () => {
  return (
    <DashboardLayout
      title="KPI Center"
      breadcrumbs={[{ label: "Analytics Hub" }, { label: "KPI Dashboard" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-4">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">KPI Targets Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Resolution efficiency checks and citizen satisfaction indexes.</p>
        </div>
        <KPIWidget
          title="Case Resolution Rate"
          percentage={84.2}
          subtitle="Target performance index: 85%"
        />
      </div>
    </DashboardLayout>
  );
};

export default KPIDashboard;
