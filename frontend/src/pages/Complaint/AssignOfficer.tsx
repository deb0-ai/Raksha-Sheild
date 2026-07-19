/**
 * AssignOfficer.tsx — Officer Case Assignment
 * Dynamic assignment selector panel listing cyber officers.
 */
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAllOfficers } from "@/hooks/usePoliceData";
import { useAssignOfficer } from "@/hooks/useComplaintData";
import { motion } from "framer-motion";
import { UserCheck, Shield, ChevronRight } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

// Fallback officers
const FALLBACK_OFFICERS = [
  { id: "o1", name: "Inspector Raj Sharma", rank: "Inspector", department: "Cyber Cell", efficiency_score: 94 },
  { id: "o2", name: "Sub-Inspector Priya Mehta", rank: "Sub-Inspector", department: "Fraud Cell", efficiency_score: 88 },
  { id: "o3", name: "Inspector Arvind Kumar", rank: "Inspector", department: "Cyber Cell", efficiency_score: 97 },
];

const AssignOfficer = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: officers, isLoading } = useAllOfficers();
  const { mutateAsync: assign } = useAssignOfficer();

  const handleAssign = async (officerId: string) => {
    await assign({ id: id!, officerId });
    navigate(`/dashboard/police/cases/${id}`);
  };

  const list = officers ?? FALLBACK_OFFICERS;

  return (
    <DashboardLayout
      title="Assign Officer"
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases" }, { label: "Assign Officer" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Route Investigation Case</h1>
          <p className="text-slate-500 text-sm mt-0.5">Assign an active investigating officer to command the case directory.</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [0,1,2].map(i => <div key={i} className="h-20 bg-white/3 rounded-2xl animate-pulse" />)
          ) : (
            list.map((officer, i) => (
              <motion.div
                key={officer.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handleAssign(officer.id)}
                className="glass-panel rounded-2xl border border-white/5 p-4 flex items-center justify-between hover:border-accent-cyan/20 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center text-accent-blue">
                    <Shield size={16} />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm leading-tight">{officer.name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{officer.rank} · {officer.department}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-accent-cyan font-heading font-bold text-sm">{officer.efficiency_score}%</p>
                    <p className="text-slate-600 text-[10px]">Efficiency</p>
                  </div>
                  <UserCheck size={16} className="text-slate-600 group-hover:text-accent-cyan transition-colors" />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AssignOfficer;
