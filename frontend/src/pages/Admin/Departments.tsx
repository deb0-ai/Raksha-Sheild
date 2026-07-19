/**
 * Departments.tsx — Admin Department Management
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import DepartmentStatistics from "@/components/admin/DepartmentStatistics";

const DepartmentsPage = () => {
  return (
    <DashboardLayout
      title="Department Control"
      breadcrumbs={[{ label: "Command Center" }, { label: "Departments" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">State Cyber Cell Departments</h1>
          <p className="text-slate-500 text-sm mt-0.5">Operational statistics and head administrators for connected state cells.</p>
        </div>

        <DepartmentStatistics />
      </div>
    </DashboardLayout>
  );
};

export default DepartmentsPage;
