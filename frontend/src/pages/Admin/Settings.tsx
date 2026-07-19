/**
 * Settings.tsx — Admin Operational Control Settings
 * Configure platform thresholds, alert triggers, and API endpoints.
 */
import { useState } from "react";
import { Settings, Save, ShieldAlert, Key, Globe, Eye, EyeOff } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const AdminSettings = () => {
  const [threshold, setThreshold] = useState(75);
  const [apiKey, setApiKey] = useState("sk-gemini-••••••••••••••••");
  const [showKey, setShowKey] = useState(false);

  return (
    <DashboardLayout
      title="Global Settings"
      breadcrumbs={[{ label: "Command Center" }, { label: "System Settings" }]}
    >
      <div className="p-5 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">System Configurations</h1>
          <p className="text-slate-500 text-sm mt-0.5">Adjust alert sensitivity values, API connections, and core security variables.</p>
        </div>

        <div className="space-y-4">
          {/* Thresholds */}
          <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
            <h3 className="text-white font-heading font-semibold text-xs flex items-center gap-2">
              <ShieldAlert size={14} className="text-accent-cyan" /> Notification Thresholds
            </h3>
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Critical Risk Trigger Score</span>
                <span className="text-white font-bold">{threshold}/100</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                value={threshold}
                onChange={e => setThreshold(Number(e.target.value))}
                className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
              />
              <p className="text-slate-600 text-[10px]">Complaints with a calculated risk score above this threshold trigger real-time alert center broadcasts automatically.</p>
            </div>
          </div>

          {/* APIs */}
          <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
            <h3 className="text-white font-heading font-semibold text-xs flex items-center gap-2">
              <Key size={14} className="text-accent-purple" /> External Intelligence APIs
            </h3>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Gemini LLM Key override</label>
                <div className="relative">
                  <input
                    type={showKey ? "text" : "password"}
                    value={apiKey}
                    onChange={e => setApiKey(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-10 py-2.5 text-white font-mono text-xs"
                  />
                  <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                    {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button className="flex items-center gap-1.5 bg-accent-purple text-white px-5 py-2.5 rounded-xl text-xs font-bold font-heading hover:scale-102 transition-transform">
          <Save size={13} /> Save Configurations
        </button>
      </div>
    </DashboardLayout>
  );
};

export default AdminSettings;
