/**
 * ExecutiveOverview.tsx — BI Executive Overview Console
 * Renders key summary indicators, resolution rates, predictions, and model logs.
 */
import { Landmark, ShieldAlert, CheckCircle, FileText, TrendingUp, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ExecutiveSummaryCard from "@/components/analytics/ExecutiveSummaryCard";
import KPIWidget from "@/components/analytics/KPIWidget";
import PredictionChart from "@/components/analytics/PredictionChart";
import AIAccuracyCard from "@/components/analytics/AIAccuracyCard";
import { useAnalyticsSummaryQuery } from "@/hooks/useAnalyticsData";

const ExecutiveOverview = () => {
  const { data: summary, isLoading, refetch } = useAnalyticsSummaryQuery();

  const mock = {
    total_complaints: 14252,
    critical_cases: 324,
    resolved_cases: 10452,
    money_lost_inr: 84000000,
    money_recovered_inr: 21000000,
  };

  const data = summary ?? mock;

  return (
    <DashboardLayout
      title="Executive Overview"
      breadcrumbs={[{ label: "Analytics Hub" }, { label: "Executive Overview" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading font-bold text-2xl text-white">Executive Intelligence Center</h1>
            <p className="text-slate-500 text-sm mt-0.5">National cyber threat indices, prediction metrics, and resolution rate targets.</p>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan">
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Indices row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ExecutiveSummaryCard
            label="Total Complaints"
            value={data.total_complaints.toLocaleString("en-IN")}
            change="+14%"
            icon={<FileText size={16} />}
          />
          <ExecutiveSummaryCard
            label="Financial Leakage"
            value={`₹${(data.money_lost_inr / 10000000).toFixed(1)} Cr`}
            change="+8.2%"
            isPositive={false}
            icon={<Landmark size={16} />}
          />
          <ExecutiveSummaryCard
            label="Unresolved Criticals"
            value={data.critical_cases.toString()}
            change="-12%"
            icon={<ShieldAlert size={16} />}
          />
        </div>

        {/* Lower layout widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <KPIWidget
            title="Case Resolution Rate"
            percentage={84.2}
            subtitle="Target performance index: 85%"
          />
          <PredictionChart />
          <AIAccuracyCard />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ExecutiveOverview;
