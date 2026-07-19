/**
 * EditComplaint.tsx — Admin / Police Case Modifier
 * Adjust priority, title, description, or suspect details.
 */
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Save, ArrowLeft, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useComplaint, useUpdateComplaint } from "@/hooks/useComplaintData";
import type { ComplaintStatus, ComplaintPriority } from "@/services/complaintService";

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30 focus:bg-white/8 transition-all";

const EditComplaint = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: c, isLoading } = useComplaint(id!);
  const { mutateAsync: update, isPending } = useUpdateComplaint();

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      title: "",
      description: "",
      priority: "Low" as ComplaintPriority,
      status: "New" as ComplaintStatus,
    },
  });

  useEffect(() => {
    if (c) {
      reset({
        title: c.title,
        description: c.description,
        priority: c.priority,
        status: c.status,
      });
    }
  }, [c, reset]);

  const onSubmit = async (data: any) => {
    await update({ id: id!, payload: data });
    navigate(`/dashboard/police/cases/${id}`);
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Loading…">
        <div className="p-8 text-center"><RefreshCw size={24} className="animate-spin mx-auto text-slate-500" /></div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Edit Case ${c?.case_number}`}
      breadcrumbs={[{ label: "Command Center" }, { label: "Cases" }, { label: "Edit Case" }]}
    >
      <div className="p-5 max-w-xl mx-auto space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold">
          <ArrowLeft size={13} /> Cancel
        </button>

        <div className="glass-panel rounded-3xl p-6 border border-white/8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Case Title</label>
              <input {...register("title")} className={inputCls} />
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Description</label>
              <textarea rows={4} {...register("description")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent-cyan/30 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Priority</label>
                <select {...register("priority")} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs">
                  {["Low", "Medium", "High", "Critical"].map(p => <option key={p} value={p} className="bg-[#081120]">{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Status</label>
                <select {...register("status")} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs">
                  {["New", "Pending", "Under Review", "Under Investigation", "Evidence Required", "Resolved", "Closed"].map(s => (
                    <option key={s} value={s} className="bg-[#081120]">{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" disabled={isPending}
              className="flex items-center gap-1.5 bg-accent-purple text-white px-5 py-2.5 rounded-xl text-xs font-bold font-heading hover:scale-102 transition-transform disabled:opacity-50">
              <Save size={13} /> Update Case Details
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EditComplaint;
