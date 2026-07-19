/**
 * AIModelPerformance.tsx — Model Analytics page
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import AIAccuracyCard from "@/components/analytics/AIAccuracyCard";

const AIModelPerformance = () => {
  return (
    <DashboardLayout
      title="AI Metrics"
      breadcrumbs={[{ label: "Analytics Hub" }, { label: "AI Model Performance" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-4">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">AI Model Performance</h1>
          <p className="text-slate-500 text-sm mt-0.5">Classification accuracies, query latencies, and neural graph metrics.</p>
        </div>
        <AIAccuracyCard />
      </div>
    </DashboardLayout>
  );
};

export default AIModelPerformance;
