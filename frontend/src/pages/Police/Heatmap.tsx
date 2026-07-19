/**
 * Heatmap.tsx — Police Command Center
 * India cybercrime heatmap using Leaflet + react-leaflet.
 * Complaint density by state/city with filters.
 */
import { useState, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { motion, AnimatePresence } from "framer-motion";
import { Map, Filter, Calendar, RefreshCw, TrendingUp, Bot } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useHeatmapData } from "@/hooks/usePoliceData";
import { AIHeatmapInsightsPanel } from "@/components/police/AIHeatmapInsightsPanel";

// ─── Static data fallback ────────────────────────────────────────────────────
const STATIC_POINTS = [
  { lat: 19.076, lng: 72.877, city: "Mumbai", state: "Maharashtra", count: 2341, complaint_type: "UPI Fraud", intensity: 95 },
  { lat: 28.613, lng: 77.209, city: "New Delhi", state: "Delhi", count: 1987, complaint_type: "Digital Arrest", intensity: 88 },
  { lat: 12.971, lng: 77.594, city: "Bengaluru", state: "Karnataka", count: 1654, complaint_type: "IT Job Fraud", intensity: 82 },
  { lat: 13.082, lng: 80.270, city: "Chennai", state: "Tamil Nadu", count: 1102, complaint_type: "Phishing", intensity: 72 },
  { lat: 17.385, lng: 78.486, city: "Hyderabad", state: "Telangana", count: 987, complaint_type: "Investment Fraud", intensity: 68 },
  { lat: 22.572, lng: 88.363, city: "Kolkata", state: "West Bengal", count: 876, complaint_type: "Lottery Scam", intensity: 64 },
  { lat: 23.022, lng: 72.571, city: "Ahmedabad", state: "Gujarat", count: 743, complaint_type: "OTP Fraud", intensity: 58 },
  { lat: 26.845, lng: 80.946, city: "Lucknow", state: "Uttar Pradesh", count: 912, complaint_type: "Job Fraud", intensity: 65 },
  { lat: 18.520, lng: 73.856, city: "Pune", state: "Maharashtra", count: 654, complaint_type: "UPI Fraud", intensity: 55 },
  { lat: 26.912, lng: 75.787, city: "Jaipur", state: "Rajasthan", count: 421, complaint_type: "Lottery Scam", intensity: 42 },
  { lat: 21.166, lng: 72.831, city: "Surat", state: "Gujarat", count: 389, complaint_type: "Counterfeit", intensity: 38 },
  { lat: 31.146, lng: 75.341, city: "Jalandhar", state: "Punjab", count: 312, complaint_type: "OTP Fraud", intensity: 34 },
  { lat: 25.594, lng: 85.137, city: "Patna", state: "Bihar", count: 445, complaint_type: "Job Fraud", intensity: 44 },
  { lat: 22.719, lng: 75.857, city: "Indore", state: "Madhya Pradesh", count: 298, complaint_type: "Phishing", intensity: 30 },
  { lat: 20.296, lng: 85.825, city: "Bhubaneswar", state: "Odisha", count: 234, complaint_type: "Investment Fraud", intensity: 26 },
];

const FRAUD_TYPES = ["All Types", "UPI Fraud", "Phishing", "Digital Arrest", "Job Fraud", "Investment Fraud", "Lottery Scam", "Counterfeit", "OTP Fraud"];
const STATES = ["All States", "Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Telangana", "West Bengal", "Gujarat", "Uttar Pradesh", "Rajasthan"];

// Color based on intensity
const getColor = (intensity: number): string => {
  if (intensity >= 80) return "#EF4444";
  if (intensity >= 60) return "#F97316";
  if (intensity >= 40) return "#EAB308";
  return "#22D3EE";
};

const getRadius = (count: number): number => {
  if (count >= 2000) return 24;
  if (count >= 1000) return 20;
  if (count >= 500) return 15;
  return 10;
};

// ─── Stats sidebar ────────────────────────────────────────────────────────────
const HeatmapStats = ({ points }: { points: typeof STATIC_POINTS }) => {
  const sorted = [...points].sort((a, b) => b.count - a.count);
  const total = points.reduce((sum, p) => sum + p.count, 0);

  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-2xl p-4 border border-white/5">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Top Hotspots</p>
        {sorted.slice(0, 6).map((p, i) => (
          <motion.div key={p.city} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
            className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
            <div className="flex items-center gap-2">
              <span className="text-slate-600 text-[10px] w-4 text-center">{i + 1}</span>
              <div>
                <p className="text-white text-xs font-semibold">{p.city}</p>
                <p className="text-slate-600 text-[10px]">{p.state}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white text-xs font-bold">{p.count.toLocaleString()}</p>
              <div className="flex items-center gap-1 justify-end">
                <div className="w-10 h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(p.count / sorted[0].count) * 100}%`, background: getColor(p.intensity) }} />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        <p className="text-slate-600 text-[10px] mt-3 text-right">Total: {total.toLocaleString()} complaints</p>
      </div>

      {/* Risk legend */}
      <div className="glass-panel rounded-2xl p-4 border border-white/5">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Risk Zones</p>
        {[
          { label: "Critical (80+)", color: "#EF4444" },
          { label: "High (60–79)", color: "#F97316" },
          { label: "Medium (40–59)", color: "#EAB308" },
          { label: "Low (<40)", color: "#22D3EE" },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2 py-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: item.color, boxShadow: `0 0 6px ${item.color}60` }} />
            <span className="text-slate-400 text-xs">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const Heatmap = () => {
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [stateFilter, setStateFilter] = useState("All States");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [showAI, setShowAI] = useState(false);

  const { data: mapData, isLoading, refetch } = useHeatmapData({
    complaint_type: typeFilter === "All Types" ? undefined : typeFilter,
    state: stateFilter === "All States" ? undefined : stateFilter,
    date_from: dateRange.from || undefined,
    date_to: dateRange.to || undefined,
  });

  const points = useMemo(() => {
    if (mapData?.points?.length) return mapData.points;
    return STATIC_POINTS.filter(p => {
      if (typeFilter !== "All Types" && p.complaint_type !== typeFilter) return false;
      if (stateFilter !== "All States" && p.state !== stateFilter) return false;
      return true;
    });
  }, [mapData, typeFilter, stateFilter]);

  return (
    <DashboardLayout
      title="Crime Heatmap"
      breadcrumbs={[{ label: "Command Center" }, { label: "Crime Heatmap" }]}
    >
      <div className="flex flex-col h-[calc(100vh-100px)]">
        {/* Toolbar */}
        <div className="flex items-center gap-4 px-5 py-3 border-b border-white/5 bg-[#060D1A] flex-shrink-0 flex-wrap">
          <div className="flex items-center gap-2">
            <Map size={16} className="text-accent-cyan" />
            <h1 className="font-heading font-bold text-white">India Crime Heatmap</h1>
            <span className="text-xs text-slate-500">{points.length} cities tracked</span>
          </div>
          <div className="flex items-center gap-3 ml-auto flex-wrap">
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-accent-cyan/30">
              {FRAUD_TYPES.map(t => <option key={t} value={t} className="bg-[#081120]">{t}</option>)}
            </select>
            <select value={stateFilter} onChange={e => setStateFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-accent-cyan/30">
              {STATES.map(s => <option key={s} value={s} className="bg-[#081120]">{s}</option>)}
            </select>
            <div className="flex items-center gap-2">
              <input type="date" value={dateRange.from} onChange={e => setDateRange(d => ({ ...d, from: e.target.value }))}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-accent-cyan/30" />
              <span className="text-slate-600 text-xs">to</span>
              <input type="date" value={dateRange.to} onChange={e => setDateRange(d => ({ ...d, to: e.target.value }))}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-accent-cyan/30" />
            </div>
            <button onClick={() => refetch()} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-accent-cyan transition-all">
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={() => setShowAI(!showAI)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all text-xs font-semibold ${
                showAI 
                  ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400" 
                  : "bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20"
              }`}
            >
              <Bot size={14} />
              AI Insights
            </button>
          </div>
        </div>

        {/* Map + Sidebar */}
        <div className="flex-1 flex overflow-hidden">
          {/* Map */}
          <div className="flex-1 relative">
            <MapContainer
              center={[20.5937, 78.9629]}
              zoom={5}
              style={{ width: "100%", height: "100%", background: "#060D1A" }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com">CARTO</a>'
              />
              <ZoomControl position="bottomright" />
              {points.map((point, i) => (
                <CircleMarker
                  key={i}
                  center={[point.lat, point.lng]}
                  radius={getRadius(point.count)}
                  fillColor={getColor(point.intensity)}
                  color={getColor(point.intensity)}
                  weight={1}
                  opacity={0.8}
                  fillOpacity={0.5}
                >
                  <Popup className="fraud-popup">
                    <div className="bg-[#081120] border border-white/10 rounded-xl p-3 text-xs min-w-[160px]">
                      <p className="text-white font-bold text-sm mb-1">{point.city}</p>
                      <p className="text-slate-400 mb-2">{point.state}</p>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Complaints</span>
                          <span className="text-white font-bold">{point.count.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Top Type</span>
                          <span className="text-white">{point.complaint_type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Risk</span>
                          <span style={{ color: getColor(point.intensity) }} className="font-bold">{point.intensity}/100</span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>

          {/* Sidebar */}
          <div className="w-64 bg-[#060D1A] border-l border-white/5 p-4 overflow-y-auto flex-shrink-0 relative z-10">
            <HeatmapStats points={points} />
          </div>

          <AnimatePresence>
            {showAI && <AIHeatmapInsightsPanel points={points} onClose={() => setShowAI(false)} />}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Heatmap;
