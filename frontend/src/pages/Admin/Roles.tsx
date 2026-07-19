/**
 * Roles.tsx — Role & Permission Matrix Configuration
 */
import DashboardLayout from "@/components/layout/DashboardLayout";
import RoleManagementTable from "@/components/admin/RoleManagementTable";

const RolesPage = () => {
  return (
    <DashboardLayout
      title="Access Control Matrix"
      breadcrumbs={[{ label: "Command Center" }, { label: "Roles & Permissions" }]}
    >
      <div className="p-5 max-w-5xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Access Control Configurations</h1>
          <p className="text-slate-500 text-sm mt-0.5">Admin privilege matrices and user role permission settings.</p>
        </div>

        <RoleManagementTable />
      </div>
    </DashboardLayout>
  );
};

export default RolesPage;
