/**
 * ComplaintWizard.tsx
 * Dynamic Multi-Step Complaint Form.
 * Steps: Citizen Details, Incident Details, Financial Loss, Evidence, Review, Submit.
 */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ArrowRight, ArrowLeft, Check, Plus, Trash2, Calendar, MapPin, DollarSign, Brain } from "lucide-react";
import EvidenceUploader from "./EvidenceUploader";

const INCIDENT_TYPES = [
  "UPI Fraud", "Digital Arrest Scam", "Investment Scam", "OTP Scam",
  "Credit Card Fraud", "Identity Theft", "QR Code Scam", "Counterfeit Currency",
  "Fake Job Scam", "Crypto Scam", "Other",
];

const wizardSchema = z.object({
  // Step 1: Citizen Details
  reporter_name: z.string().min(3, "Name must be at least 3 characters"),
  reporter_phone: z.string().min(10, "Invalid phone number"),
  reporter_email: z.string().email("Invalid email address"),
  // Step 2: Incident Details
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Please provide a detailed description"),
  complaint_type: z.string().min(1, "Select an incident type"),
  incident_date: z.string().min(1, "Date is required"),
  incident_time: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  // Step 3: Financial Loss & Suspect details
  loss_amount: z.coerce.number().min(0).optional(),
  suspect_phone: z.string().optional(),
  suspect_upi: z.string().optional(),
  suspect_bank: z.string().optional(),
});

type WizardForm = z.infer<typeof wizardSchema>;

interface ComplaintWizardProps {
  onSubmit: (data: WizardForm, files: File[]) => void;
  isSubmitting?: boolean;
}

export const ComplaintWizard = ({ onSubmit, isSubmitting = false }: ComplaintWizardProps) => {
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);

  const { register, handleSubmit, trigger, getValues, formState: { errors } } = useForm<WizardForm>({
    resolver: zodResolver(wizardSchema),
    defaultValues: {
      loss_amount: 0,
    },
  });

  const nextStep = async () => {
    let fieldsToValidate: (keyof WizardForm)[] = [];
    if (step === 1) fieldsToValidate = ["reporter_name", "reporter_phone", "reporter_email"];
    if (step === 2) fieldsToValidate = ["title", "description", "complaint_type", "incident_date", "city", "state"];

    const valid = fieldsToValidate.length > 0 ? await trigger(fieldsToValidate) : true;
    if (valid) setStep(s => s + 1);
  };

  const prevStep = () => setStep(s => s - 1);

  const handleFormSubmit = (data: WizardForm) => {
    onSubmit(data, files);
  };

  const formValues = getValues();

  return (
    <div className="glass-panel rounded-3xl border border-white/8 p-6 max-w-2xl mx-auto overflow-hidden relative">
      {/* Stepper bar */}
      <div className="flex justify-between items-center mb-8 px-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-heading font-bold text-xs transition-all ${
              step >= s ? "bg-accent-cyan/20 border-accent-cyan text-accent-cyan" : "bg-white/3 border-white/10 text-slate-500"
            }`}>
              {step > s ? <Check size={14} /> : s}
            </div>
            {s < 5 && (
              <div className={`h-0.5 flex-1 mx-2 transition-all ${
                step > s ? "bg-accent-cyan" : "bg-white/5"
              }`} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <AnimatePresence mode="wait">
          {/* Step 1: Citizen Details */}
          {step === 1 && (
            <motion.div key="step-1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
              <h3 className="font-heading font-bold text-white text-base">Step 1: Citizen Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Full Name</label>
                  <input {...register("reporter_name")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30" />
                  {errors.reporter_name && <p className="text-red-400 text-xs mt-1">{errors.reporter_name.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Phone Number</label>
                    <input {...register("reporter_phone")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30" />
                    {errors.reporter_phone && <p className="text-red-400 text-xs mt-1">{errors.reporter_phone.message}</p>}
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Email Address</label>
                    <input {...register("reporter_email")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30" />
                    {errors.reporter_email && <p className="text-red-400 text-xs mt-1">{errors.reporter_email.message}</p>}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Incident Details */}
          {step === 2 && (
            <motion.div key="step-2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
              <h3 className="font-heading font-bold text-white text-base">Step 2: Incident Details</h3>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Scam Category</label>
                    <select {...register("complaint_type")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent-cyan/30">
                      <option value="" className="bg-[#081120]">Select Incident Type</option>
                      {INCIDENT_TYPES.map(t => <option key={t} value={t} className="bg-[#081120]">{t}</option>)}
                    </select>
                    {errors.complaint_type && <p className="text-red-400 text-xs mt-1">{errors.complaint_type.message}</p>}
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Date of Incident</label>
                    <input type="date" {...register("incident_date")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent-cyan/30" />
                    {errors.incident_date && <p className="text-red-400 text-xs mt-1">{errors.incident_date.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Incident Title</label>
                  <input {...register("title")} placeholder="e.g. UPI fraud from fake buyer on OLX" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30" />
                  {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Detailed Description</label>
                  <textarea rows={4} {...register("description")} placeholder="Describe the sequence of events, suspect demands, etc..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/30 resize-none" />
                  {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">City</label>
                    <input {...register("city")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent-cyan/30" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">State</label>
                    <input {...register("state")} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent-cyan/30" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Financial Loss & Suspects */}
          {step === 3 && (
            <motion.div key="step-3" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
              <h3 className="font-heading font-bold text-white text-base">Step 3: Loss & Suspect Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Financial Loss Amount (INR)</label>
                  <div className="relative">
                    <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input type="number" {...register("loss_amount")} className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent-cyan/30" />
                  </div>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Suspect Phone Number (if any)</label>
                  <input {...register("suspect_phone")} placeholder="Enter suspect number" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Suspect UPI ID</label>
                    <input {...register("suspect_upi")} placeholder="e.g. scammer@upi" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Suspect Bank Account</label>
                    <input {...register("suspect_bank")} placeholder="e.g. 123456789012" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Evidence Upload */}
          {step === 4 && (
            <motion.div key="step-4" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
              <h3 className="font-heading font-bold text-white text-base">Step 4: Evidence Files</h3>
              <EvidenceUploader onFilesSelected={setFiles} />
            </motion.div>
          )}

          {/* Step 5: Review & Submit */}
          {step === 5 && (
            <motion.div key="step-5" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
              <h3 className="font-heading font-bold text-white text-base">Step 5: Review & AI Screening</h3>

              {/* AI preliminary screening simulation */}
              <div className="p-4 bg-accent-purple/5 border border-accent-purple/20 rounded-2xl flex items-start gap-3">
                <Brain size={18} className="text-accent-purple flex-shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <p className="text-white font-semibold text-xs">AI Preliminary Model Screening</p>
                  <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                    Preliminary analysis indicates {formValues.complaint_type || "selected fraud type"} markers. Risk factor calculation and graph indexing will run upon final submission.
                  </p>
                </div>
              </div>

              <div className="glass-panel border border-white/5 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-500">Reporter</span>
                  <span className="text-white">{formValues.reporter_name} ({formValues.reporter_phone})</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-500">Incident</span>
                  <span className="text-white">{formValues.title}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-500">Loss</span>
                  <span className="text-orange-400 font-bold">₹{Number(formValues.loss_amount).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Evidence Files</span>
                  <span className="text-white">{files.length} attachment(s)</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action row */}
        <div className="flex justify-between pt-4 border-t border-white/5">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-white transition-colors disabled:opacity-40"
          >
            <ArrowLeft size={13} /> Back
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex items-center gap-1.5 bg-accent-cyan/15 border border-accent-cyan/20 text-accent-cyan px-5 py-2.5 rounded-xl text-xs font-bold font-heading hover:scale-102 transition-transform"
            >
              Continue <ArrowRight size={13} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] px-6 py-2.5 rounded-xl text-xs font-bold font-heading hover:scale-102 transition-transform disabled:opacity-50"
            >
              {isSubmitting ? "Submitting…" : "Confirm & Submit"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ComplaintWizard;
