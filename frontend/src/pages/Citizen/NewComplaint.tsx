/**
 * NewComplaint.tsx — Multi-step complaint filing form
 * Step 1: Incident Details
 * Step 2: Suspect Information
 * Step 3: Review & Submit
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FileText, User, CheckCircle, ChevronRight, ChevronLeft,
  AlertTriangle, Calendar, MapPin, Phone, Mail, Hash,
  Banknote, Send, Upload,
} from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { useCreateComplaint } from "@/hooks/useCitizenData";
import type { ComplaintType } from "@/services/citizenService";

// ─── Schema ───────────────────────────────────────────────────────────────────
const COMPLAINT_TYPES: ComplaintType[] = [
  "UPI Fraud", "Online Banking Fraud", "Phishing", "Job Fraud",
  "Lottery Scam", "Investment Fraud", "Digital Arrest",
  "Impersonation", "Romance Scam", "Counterfeit Currency",
  "Social Media Fraud", "OTP Fraud", "Other",
];

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu & Kashmir", "Ladakh",
];

const step1Schema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().min(50, "Please describe the incident in detail (min 50 chars)"),
  complaint_type: z.string().min(1, "Select a complaint category"),
  incident_date: z.string().min(1, "Select the incident date"),
  city: z.string().min(2, "Enter your city"),
  state: z.string().min(1, "Select your state"),
});

const step2Schema = z.object({
  phone_number: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  upi_id: z.string().optional(),
  bank_account: z.string().optional(),
  transaction_amount: z.coerce.number().min(0).optional(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

// ─── Step indicator ───────────────────────────────────────────────────────────
const StepIndicator = ({ current, steps }: { current: number; steps: string[] }) => (
  <div className="flex items-center justify-center gap-2 mb-8">
    {steps.map((label, i) => {
      const stepNum = i + 1;
      const done = current > stepNum;
      const active = current === stepNum;
      return (
        <div key={i} className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <motion.div
              animate={{
                background: done ? "linear-gradient(135deg,#34D399,#10B981)" :
                             active ? "linear-gradient(135deg,#00F0FF,#0066FF)" :
                             "rgba(255,255,255,0.05)",
                scale: active ? 1.15 : 1,
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center font-heading font-bold text-xs"
              style={{ color: done || active ? "#081120" : "#64748b" }}
            >
              {done ? <CheckCircle size={14} /> : stepNum}
            </motion.div>
            <span className={`text-[10px] font-medium hidden sm:block ${active ? "text-accent-cyan" : done ? "text-green-400" : "text-slate-600"}`}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-12 sm:w-20 h-px mb-5 ${done ? "bg-green-400/40" : "bg-white/8"} transition-colors`} />
          )}
        </div>
      );
    })}
  </div>
);

// ─── Input helpers ────────────────────────────────────────────────────────────
const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/40 focus:bg-white/8 transition-all";
const labelClass = "text-sm text-slate-300 font-medium block mb-2";

const FieldGroup = ({ label, children, error }: {
  label: string; children: React.ReactNode; error?: string;
}) => (
  <div className="space-y-1.5">
    <label className={labelClass}>{label}</label>
    {children}
    {error && <p className="text-red-400 text-xs">{error}</p>}
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const NewComplaint = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const { mutateAsync: createComplaint, isPending } = useCreateComplaint();

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema) });

  const onStep1 = form1.handleSubmit((data) => {
    setStep1Data(data);
    setStep(2);
  });

  const onStep2 = form2.handleSubmit(async (data) => {
    if (!step1Data) return;
    setStep(3);
  });

  const onSubmit = async () => {
    if (!step1Data) return;
    const step2 = form2.getValues();
    try {
      const complaint = await createComplaint({
        ...step1Data,
        complaint_type: step1Data.complaint_type as ComplaintType,
        phone_number: step2.phone_number || undefined,
        email: step2.email || undefined,
        upi_id: step2.upi_id || undefined,
        bank_account: step2.bank_account || undefined,
        transaction_amount: step2.transaction_amount,
      });
      navigate(`/citizen/complaints/${complaint.id}`, { state: { success: true } });
    } catch {
      // Error handled by global interceptor
    }
  };

  return (
    <DashboardLayout
      title="File New Complaint"
      breadcrumbs={[{ label: "Home" }, { label: "Complaints" }, { label: "New Complaint" }]}
    >
      <div className="p-6 max-w-2xl mx-auto">
        <StepIndicator
          current={step}
          steps={["Incident Details", "Suspect Info", "Review & Submit"]}
        />

        <AnimatePresence mode="wait">
          {/* ── STEP 1: Incident Details ── */}
          {step === 1 && (
            <motion.form
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={onStep1}
              className="glass-panel rounded-3xl p-7 border border-white/8 space-y-5"
              noValidate
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20">
                  <FileText size={18} className="text-accent-cyan" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-white text-lg">Incident Details</h2>
                  <p className="text-slate-400 text-xs">Describe what happened to you</p>
                </div>
              </div>

              <FieldGroup label="Complaint Title *" error={form1.formState.errors.title?.message}>
                <input
                  {...form1.register("title")}
                  placeholder="Brief title of the incident (e.g., UPI fraud via WhatsApp)"
                  className={inputClass}
                />
              </FieldGroup>

              <FieldGroup label="Complaint Category *" error={form1.formState.errors.complaint_type?.message}>
                <select {...form1.register("complaint_type")} className={`${inputClass} appearance-none`}>
                  <option value="" className="bg-[#081120]">Select category...</option>
                  {COMPLAINT_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-[#081120]">{t}</option>
                  ))}
                </select>
              </FieldGroup>

              <FieldGroup label="Detailed Description *" error={form1.formState.errors.description?.message}>
                <textarea
                  {...form1.register("description")}
                  rows={5}
                  placeholder="Describe the fraud in detail — what happened, how it happened, what you lost..."
                  className={`${inputClass} resize-none`}
                />
              </FieldGroup>

              <div className="grid grid-cols-2 gap-4">
                <FieldGroup label="Incident Date *" error={form1.formState.errors.incident_date?.message}>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    <input
                      {...form1.register("incident_date")}
                      type="date"
                      max={new Date().toISOString().split("T")[0]}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </FieldGroup>
                <FieldGroup label="City *" error={form1.formState.errors.city?.message}>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    <input {...form1.register("city")} placeholder="Your city" className={`${inputClass} pl-10`} />
                  </div>
                </FieldGroup>
              </div>

              <FieldGroup label="State *" error={form1.formState.errors.state?.message}>
                <select {...form1.register("state")} className={`${inputClass} appearance-none`}>
                  <option value="" className="bg-[#081120]">Select state...</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s} className="bg-[#081120]">{s}</option>
                  ))}
                </select>
              </FieldGroup>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold py-3.5 rounded-xl text-sm"
              >
                Continue to Suspect Info
                <ChevronRight size={16} />
              </motion.button>
            </motion.form>
          )}

          {/* ── STEP 2: Suspect Info ── */}
          {step === 2 && (
            <motion.form
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={onStep2}
              className="glass-panel rounded-3xl p-7 border border-white/8 space-y-5"
              noValidate
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-accent-purple/10 border border-accent-purple/20">
                  <User size={18} className="text-accent-purple" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-white text-lg">Suspect Information</h2>
                  <p className="text-slate-400 text-xs">All fields are optional — share what you know</p>
                </div>
              </div>

              <div className="p-4 bg-accent-blue/5 border border-accent-blue/15 rounded-2xl text-xs text-slate-400">
                💡 Providing suspect details helps our AI detect fraud networks faster. Even one identifier helps.
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FieldGroup label="Suspect Phone Number" error={form2.formState.errors.phone_number?.message}>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    <input {...form2.register("phone_number")} placeholder="+91 98765 43210" className={`${inputClass} pl-10`} />
                  </div>
                </FieldGroup>
                <FieldGroup label="Suspect Email" error={form2.formState.errors.email?.message}>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    <input {...form2.register("email")} type="email" placeholder="suspect@example.com" className={`${inputClass} pl-10`} />
                  </div>
                </FieldGroup>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FieldGroup label="UPI ID" error={form2.formState.errors.upi_id?.message}>
                  <div className="relative">
                    <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    <input {...form2.register("upi_id")} placeholder="suspect@upi" className={`${inputClass} pl-10`} />
                  </div>
                </FieldGroup>
                <FieldGroup label="Bank Account Number" error={form2.formState.errors.bank_account?.message}>
                  <input {...form2.register("bank_account")} placeholder="Account number" className={inputClass} />
                </FieldGroup>
              </div>

              <FieldGroup label="Transaction Amount Lost (₹)" error={form2.formState.errors.transaction_amount?.message}>
                <div className="relative">
                  <Banknote size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                  <input
                    {...form2.register("transaction_amount")}
                    type="number"
                    min="0"
                    placeholder="Amount in INR"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </FieldGroup>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1 px-5 py-3.5 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm transition-all"
                >
                  <ChevronLeft size={15} /> Back
                </button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-accent-purple to-accent-blue text-white font-heading font-bold py-3.5 rounded-xl text-sm"
                >
                  Review Complaint
                  <ChevronRight size={16} />
                </motion.button>
              </div>
            </motion.form>
          )}

          {/* ── STEP 3: Review & Submit ── */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="glass-panel rounded-3xl p-7 border border-white/8 space-y-5"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-green-400/10 border border-green-400/20">
                  <CheckCircle size={18} className="text-green-400" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-white text-lg">Review & Submit</h2>
                  <p className="text-slate-400 text-xs">Verify details before submitting</p>
                </div>
              </div>

              {/* Summary */}
              {step1Data && (
                <div className="space-y-3">
                  {[
                    { label: "Title", value: step1Data.title },
                    { label: "Category", value: step1Data.complaint_type },
                    { label: "Incident Date", value: new Date(step1Data.incident_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) },
                    { label: "Location", value: `${step1Data.city}, ${step1Data.state}` },
                    { label: "Description", value: step1Data.description.slice(0, 120) + "..." },
                  ].map((item) => (
                    <div key={item.label} className="flex gap-4 p-3 bg-white/3 rounded-xl">
                      <span className="text-slate-500 text-xs font-medium w-28 flex-shrink-0">{item.label}</span>
                      <span className="text-white text-xs">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-4 bg-accent-cyan/5 border border-accent-cyan/15 rounded-2xl">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={15} className="text-accent-cyan mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    By submitting, you confirm that the information provided is accurate to the best of your knowledge. Filing false complaints is punishable under Indian law.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1 px-5 py-3.5 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm transition-all"
                >
                  <ChevronLeft size={15} /> Edit
                </button>
                <motion.button
                  onClick={onSubmit}
                  disabled={isPending}
                  whileHover={{ scale: isPending ? 1 : 1.02, boxShadow: "0 0 20px rgba(52,211,153,0.3)" }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-heading font-bold py-3.5 rounded-xl text-sm disabled:opacity-60"
                >
                  {isPending ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Send size={15} /> Submit Complaint</>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
};

export default NewComplaint;
