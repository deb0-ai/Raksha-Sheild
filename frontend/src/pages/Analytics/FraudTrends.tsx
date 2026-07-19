/**
 * FraudTrends.tsx — Cyber scam trends page
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import PredictionChart from "@/components/analytics/PredictionChart";

const FraudTrends = () => {
  return (
    <DashboardLayout
      title="Fraud Trends"
      breadcrumbs={[{ label: "Analytics Hub" }, { label: "Fraud Trends" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-4">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Scam Methodology Trends</h1>
          <p className="text-slate-500 text-sm mt-0.5">Statistical growth indicators by cybercrime category.</p>
        </div>
        <PredictionChart />
      </div>
    </DashboardLayout>
  );
};

export default FraudTrends;
