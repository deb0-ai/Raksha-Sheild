/**
 * DepartmentStatistics.tsx
 * Lists cyber cells and departments with their workload, resolved cases, and efficiency.
 */
import { motion } from "framer-motion";
import { Building2, TrendingUp, Shield } from "lucide-react";
import type { AdminDepartment } from "@/services/adminService";

// Static fallback data
const STATIC_DEPTS: AdminDepartment[] = [
  { id: "1", name: "Maharashtra Cyber Cell", head_name: "IG Yashasvi Yadav", officers_count: 142, cases_active: 324, cases_resolved: 1892, efficiency_rating: 92 },
  { id: "2", name: "Karnataka Cyber Command", head_name: "SP Amit Singh", officers_count: 98, cases_active: 211, cases_resolved: 1452, efficiency_rating: 88 },
  { id: "3", name: "Delhi Cyber Crime Unit", head_name: "DCP Hemant Tiwari", officers_count: 120, cases_active: 412, cases_resolved: 2102, efficiency_rating: 94 },
  { id: "4", name: "Tamil Nadu Cyber Cell", head_name: "SP Praveen Kumar", officers_count: 85, cases_active: 189, cases_resolved: 1102, efficiency_rating: 85 },
];

interface DepartmentStatisticsProps {
  depts?: AdminDepartment[];
}

export const DepartmentStatistics = ({ depts = STATIC_DEPTS }: DepartmentStatisticsProps) => {
  return (
    <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-white/2">
        <div className="flex items-center gap-2">
          <Building2 size={15} className="text-accent-cyan" />
          <h3 className="font-heading font-semibold text-white text-sm">State Department Workloads</h3>
        </div>
      </div>

      <div className="divide-y divide-white/5">
        {depts.map((dept, i) => (
          <motion.div
            key={dept.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/3 transition-colors"
          >
            <div>
              <div className="flex items-center gap-2">
                <Shield size={12} className="text-accent-blue" />
                <span className="text-white text-sm font-semibold">{dept.name}</span>
              </div>
              <p className="text-slate-500 text-xs mt-0.5">Head: {dept.head_name} · {dept.officers_count} Officers</p>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-white text-xs font-semibold">{dept.cases_active} Active</p>
                <p className="text-slate-600 text-[10px]">{dept.cases_resolved} Resolved</p>
              </div>
              <div className="text-right">
                <p className="text-accent-cyan font-heading font-bold text-sm">{dept.efficiency_rating}%</p>
                <p className="text-slate-600 text-[10px]">Efficiency</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DepartmentStatistics;
