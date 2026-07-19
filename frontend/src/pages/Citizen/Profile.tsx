/**
 * Profile.tsx — Citizen Portal
 * User profile management with tabs: Personal Info, Security, Notifications.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User, Lock, Bell, Camera, Save, Eye, EyeOff, Shield,
  Mail, Phone, MapPin, CheckCircle, AlertCircle,
} from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { useMyProfile, useUpdateProfile, useChangePassword } from "@/hooks/useCitizenData";
import { useAuth } from "@/context/AuthContext";
import { extractErrorMessage } from "@/utils/error";

// ─── Schemas ──────────────────────────────────────────────────────────────────
const profileSchema = z.object({
  full_name: z.string().min(3, "Name must be at least 3 characters"),
  phone: z.string().regex(/^[+]?[0-9\s\-()]{10,15}$/, "Invalid phone number"),
  city: z.string().optional(),
  state: z.string().optional(),
});

const passwordSchema = z.object({
  current_password: z.string().min(1, "Required"),
  new_password: z.string().min(8, "Min 8 characters")
    .regex(/[A-Z]/, "Uppercase required")
    .regex(/[0-9]/, "Number required")
    .regex(/[^A-Za-z0-9]/, "Special char required"),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, {
  message: "Passwords do not match", path: ["confirm_password"],
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-accent-cyan/40 focus:bg-white/8 transition-all";

// ─── Tab: Personal Info ───────────────────────────────────────────────────────
const PersonalInfo = ({ profile }: { profile: ReturnType<typeof useMyProfile>["data"] }) => {
  const { mutateAsync: update, isPending } = useUpdateProfile();
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name ?? "",
      phone: profile?.phone ?? "",
      city: profile?.city ?? "",
      state: profile?.state ?? "",
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    try {
      await update(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {}
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-3 bg-green-400/10 border border-green-400/20 rounded-xl text-green-400 text-sm"
        >
          <CheckCircle size={14} /> Profile updated successfully!
        </motion.div>
      )}

      {/* Avatar */}
      <div className="flex items-center gap-4 p-5 glass-panel rounded-2xl border border-white/5">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-blue/30 border border-white/10 flex items-center justify-center text-white font-heading font-bold text-2xl">
            {profile?.full_name?.[0] ?? "U"}
          </div>
          <button
            type="button"
            className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent-cyan rounded-full flex items-center justify-center"
            aria-label="Change avatar"
          >
            <Camera size={11} className="text-[#081120]" />
          </button>
        </div>
        <div>
          <p className="text-white font-semibold">{profile?.full_name ?? "User"}</p>
          <p className="text-slate-400 text-xs">{profile?.email}</p>
          <div className="flex items-center gap-1 mt-1">
            {profile?.is_verified
              ? <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle size={10} /> Verified Account</span>
              : <span className="flex items-center gap-1 text-yellow-400 text-xs"><AlertCircle size={10} /> Unverified</span>
            }
          </div>
        </div>
      </div>

      {/* Form fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
            <User size={12} className="text-slate-500" /> Full Name
          </label>
          <input {...register("full_name")} className={inputCls} />
          {errors.full_name && <p className="text-red-400 text-xs">{errors.full_name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
            <Mail size={12} className="text-slate-500" /> Email Address
          </label>
          <input value={profile?.email ?? ""} disabled className={`${inputCls} opacity-50 cursor-not-allowed`} />
          <p className="text-slate-600 text-xs">Email cannot be changed</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
            <Phone size={12} className="text-slate-500" /> Phone Number
          </label>
          <input {...register("phone")} placeholder="+91 98765 43210" className={inputCls} />
          {errors.phone && <p className="text-red-400 text-xs">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
            <MapPin size={12} className="text-slate-500" /> City
          </label>
          <input {...register("city")} placeholder="Your city" className={inputCls} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
            <MapPin size={12} className="text-slate-500" /> State
          </label>
          <input {...register("state")} placeholder="Your state" className={inputCls} />
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={isPending}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-6 py-3 rounded-xl text-sm disabled:opacity-60"
      >
        {isPending ? <div className="w-4 h-4 border-2 border-[#081120]/30 border-t-[#081120] rounded-full animate-spin" /> : <Save size={14} />}
        Save Changes
      </motion.button>
    </form>
  );
};

// ─── Tab: Security ────────────────────────────────────────────────────────────
const SecurityTab = () => {
  const { mutateAsync: changePw, isPending } = useChangePassword();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = async (data: PasswordForm) => {
    setError(null);
    try {
      await changePw({ current_password: data.current_password, new_password: data.new_password });
      setSuccess(true);
      reset();
      setTimeout(() => setSuccess(false), 3000);
    } catch (e: unknown) {
      setError(extractErrorMessage(e, "Failed to change password."));
    }
  };

  return (
    <div className="space-y-6">
      {/* Password Change */}
      <div className="glass-panel rounded-2xl p-6 border border-white/5">
        <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
          <Lock size={14} className="text-accent-purple" /> Change Password
        </h3>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 p-3 bg-green-400/10 border border-green-400/20 rounded-xl text-green-400 text-sm mb-4"
          >
            <CheckCircle size={14} /> Password changed successfully!
          </motion.div>
        )}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-400/10 border border-red-400/20 rounded-xl text-red-400 text-sm mb-4">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {[
            { field: "current_password" as const, label: "Current Password", show: showCurrent, toggle: () => setShowCurrent(v => !v) },
            { field: "new_password" as const, label: "New Password", show: showNew, toggle: () => setShowNew(v => !v) },
            { field: "confirm_password" as const, label: "Confirm New Password", show: showNew, toggle: () => {} },
          ].map(({ field, label, show, toggle }) => (
            <div key={field} className="space-y-1.5">
              <label className="text-sm text-slate-300 font-medium block">{label}</label>
              <div className="relative">
                <input
                  {...register(field)}
                  type={show ? "text" : "password"}
                  className={inputCls}
                  placeholder={`Enter ${label.toLowerCase()}`}
                />
                {field !== "confirm_password" && (
                  <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {show ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                )}
              </div>
              {errors[field] && <p className="text-red-400 text-xs">{errors[field]?.message}</p>}
            </div>
          ))}

          <motion.button
            type="submit"
            disabled={isPending}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 bg-gradient-to-r from-accent-purple to-accent-blue text-white font-heading font-bold px-6 py-3 rounded-xl text-sm disabled:opacity-60"
          >
            {isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield size={14} />}
            Update Password
          </motion.button>
        </form>
      </div>

      {/* Security info */}
      <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-3">
        <h3 className="font-heading font-semibold text-white text-sm">Account Security Status</h3>
        {[
          { label: "Two-Factor Authentication", status: "Not Enabled", color: "text-yellow-400", action: "Enable" },
          { label: "Login Notifications", status: "Active", color: "text-green-400", action: null },
          { label: "Active Sessions", status: "1 device", color: "text-accent-cyan", action: "View" },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
            <div>
              <p className="text-white text-sm">{item.label}</p>
              <p className={`text-xs ${item.color}`}>{item.status}</p>
            </div>
            {item.action && (
              <button className="text-xs text-accent-cyan hover:underline">{item.action}</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Tab: Notifications ───────────────────────────────────────────────────────
const NotificationsTab = ({ prefs }: {
  prefs?: { email_notifications: boolean; sms_notifications: boolean; push_notifications: boolean; complaint_updates: boolean; safety_alerts: boolean };
}) => {
  const [settings, setSettings] = useState(prefs ?? {
    email_notifications: true,
    sms_notifications: true,
    push_notifications: false,
    complaint_updates: true,
    safety_alerts: true,
  });

  const Toggle = ({ key: k, label, desc }: { key: keyof typeof settings; label: string; desc: string }) => (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div>
        <p className="text-white text-sm">{label}</p>
        <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
      </div>
      <motion.button
        onClick={() => setSettings(s => ({ ...s, [k]: !s[k as keyof typeof settings] }))}
        animate={{
          background: settings[k as keyof typeof settings]
            ? "linear-gradient(135deg,#00F0FF,#0066FF)"
            : "rgba(255,255,255,0.06)",
        }}
        className="w-11 h-6 rounded-full flex items-center px-1 transition-all"
        aria-label={`Toggle ${label}`}
      >
        <motion.div
          animate={{ x: settings[k as keyof typeof settings] ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="w-4 h-4 bg-white rounded-full shadow-sm"
        />
      </motion.button>
    </div>
  );

  return (
    <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-1">
      <h3 className="font-heading font-semibold text-white text-sm mb-4 flex items-center gap-2">
        <Bell size={14} className="text-accent-cyan" /> Notification Preferences
      </h3>
      <Toggle key="email_notifications" label="Email Notifications" desc="Receive updates via email" />
      <Toggle key="sms_notifications" label="SMS Notifications" desc="Important alerts via SMS" />
      <Toggle key="push_notifications" label="Push Notifications" desc="Browser push notifications" />
      <Toggle key="complaint_updates" label="Complaint Updates" desc="Status changes on your complaints" />
      <Toggle key="safety_alerts" label="Safety Alerts" desc="New scam alerts and fraud warnings" />
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const Profile = () => {
  const [tab, setTab] = useState<"personal" | "security" | "notifications">("personal");
  const { data: profile, isLoading } = useMyProfile();

  const TABS = [
    { key: "personal" as const, label: "Personal Info", icon: <User size={14} /> },
    { key: "security" as const, label: "Security", icon: <Lock size={14} /> },
    { key: "notifications" as const, label: "Notifications", icon: <Bell size={14} /> },
  ];

  return (
    <DashboardLayout
      title="My Profile"
      breadcrumbs={[{ label: "Home" }, { label: "Profile" }]}
    >
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        {/* Tab bar */}
        <div className="flex gap-2 p-1 bg-white/3 border border-white/5 rounded-2xl w-fit">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === t.key
                  ? "bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t.icon}
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[0,1,2,3].map(i => <div key={i} className="h-12 bg-white/5 rounded-xl" />)}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {tab === "personal" && (
              <motion.div key="personal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <PersonalInfo profile={profile} />
              </motion.div>
            )}
            {tab === "security" && (
              <motion.div key="security" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <SecurityTab />
              </motion.div>
            )}
            {tab === "notifications" && (
              <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <NotificationsTab prefs={profile?.notification_preferences} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Profile;
