/**
 * FinancialLoss.tsx — Financial Loss & Recovery Analytics
 * Visualizes total money lost, recovered amounts, and banking timelines.
 */
import { Landmark, TrendingUp, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ExecutiveSummaryCard from "@/components/analytics/ExecutiveSummaryCard";
import { useAnalyticsSummaryQuery } from "@/hooks/useAnalyticsData";

const FinancialLoss = () => {
  const { data: summary, isLoading } = useAnalyticsSummaryQuery();

  const mock = {
    money_lost_inr: 84000000,
    money_recovered_inr: 21000000,
  };

  const data = summary ?? mock;

  return (
    <DashboardLayout
      title="Financial Loss"
      breadcrumbs={[{ label: "Analytics Hub" }, { label: "Financial Loss" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Financial Loss & Recovery</h1>
          <p className="text-slate-500 text-sm mt-0.5">National cyber fraud monetary indicators and state freeze success rates.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ExecutiveSummaryCard
            label="Total Money Lost"
            value={`₹${(data.money_lost_inr / 10000000).toFixed(1)} Cr`}
            change="+8.2%"
            isPositive={false}
            icon={<Landmark size={16} />}
          />
          <ExecutiveSummaryCard
            label="Total Money Recovered"
            value={`₹${(data.money_recovered_inr / 10000000).toFixed(1)} Cr`}
            change="+14%"
            icon={<Landmark size={16} className="text-green-400" />}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FinancialLoss;
