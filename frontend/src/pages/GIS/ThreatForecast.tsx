/**
 * ThreatForecast.tsx — Geospatial Scam Forecasting
 * Lists regions expected to experience high volume crime growth rates.
 */
import { motion } from "framer-motion";
import { AlertTriangle, MapPin, ShieldAlert, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const FORECASTS = [
  { region: "Jamtara, Jharkhand", scam: "OTP Phishing", risk: "High", growth: "+45%", description: "Phishing call center networks scaling operations targeting rural bank users." },
  { region: "Mewat, Haryana", scam: "OLX Buyer QR Fraud", risk: "Critical", growth: "+124%", description: "Fake merchant profiles generating transactions targeting peer marketplaces." },
  { region: "Gurugram, Haryana", scam: "Digital Arrest Extortion", risk: "Critical", growth: "+87%", description: "Impersonators utilizing WhatsApp video calls posing as Central bureau officers." },
];

const ThreatForecast = () => {
  return (
    <DashboardLayout
      title="GIS Forecasts"
      breadcrumbs={[{ label: "Geospatial Center" }, { label: "Threat Forecasts" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={16} className="text-orange-400" />
            <span className="text-orange-400 text-xs font-semibold">Predictive scam forecasts</span>
          </div>
          <h1 className="font-heading font-bold text-2xl text-white">Geospatial Threat Forecasts</h1>
          <p className="text-slate-500 text-sm">Spatial analytics charting anticipated cybercrime growth vectors.</p>
        </div>

        <div className="space-y-4">
          {FORECASTS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass-panel border p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start gap-4 ${
                item.risk === "Critical" ? "border-red-400/25 bg-red-400/3" : "border-orange-400/20 bg-orange-400/3"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="text-accent-cyan" />
                  <span className="text-white font-bold text-sm leading-none">{item.region}</span>
                  <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                    item.risk === "Critical" ? "text-red-400 border-red-400/20 bg-red-400/10" : "text-orange-400 border-orange-400/20"
                  }`}>{item.risk}</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed max-w-xl">
                  {item.description}
                </p>
              </div>

              <div className="text-left sm:text-right flex-shrink-0">
                <p className="text-red-400 font-heading font-bold text-sm flex items-center gap-1"><TrendingUp size={12} /> {item.growth} growth</p>
                <p className="text-slate-500 text-[10px] mt-1 font-semibold uppercase">{item.scam}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ThreatForecast;
