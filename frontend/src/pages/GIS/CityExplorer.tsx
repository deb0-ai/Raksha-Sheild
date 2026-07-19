/**
 * CityExplorer.tsx — District and City hot spots lists
 * Catalog tracking cities, risk scores, and unresolved cases count.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, RefreshCw, Building, ShieldAlert } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const STATIC_CITIES = [
  { rank: 1, name: "Mumbai NCR", state: "Maharashtra", risk: 94, incidents: 12452, loss: "₹8.4 Cr" },
  { rank: 2, name: "Delhi Central", state: "Delhi", risk: 91, incidents: 10204, loss: "₹12.1 Cr" },
  { rank: 3, name: "Bengaluru South", state: "Karnataka", risk: 87, incidents: 8452, loss: "₹6.2 Cr" },
  { rank: 4, name: "Hyderabad Central", state: "Telangana", risk: 78, incidents: 6102, loss: "₹4.5 Cr" },
  { rank: 5, name: "Ahmedabad East", state: "Gujarat", risk: 71, incidents: 4102, loss: "₹2.8 Cr" },
];

const CityExplorer = () => {
  const [search, setSearch] = useState("");

  const filtered = STATIC_CITIES.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.state.toLowerCase().includes(search.toLowerCase()));

  return (
    <DashboardLayout
      title="City Hotspots"
      breadcrumbs={[{ label: "Geospatial Center" }, { label: "City Explorer" }]}
    >
      <div className="p-5 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building size={18} className="text-accent-cyan" />
            <h1 className="font-heading font-bold text-2xl text-white">City & District Hotspots</h1>
          </div>
          <button className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-white transition-colors">
            <RefreshCw size={13} />
          </button>
        </div>

        {/* Filters */}
        <div className="relative">
          <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search city or state nodes…"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-600 text-sm focus:outline-none" />
        </div>

        {/* Directory table */}
        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-white/3 border-b border-white/5 text-slate-500">
              <tr>
                <th className="py-3 px-4 text-left font-semibold uppercase">Rank</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">City Node</th>
                <th className="py-3 px-4 text-left font-semibold uppercase">State</th>
                <th className="py-3 px-4 text-center font-semibold uppercase">Risk Index</th>
                <th className="py-3 px-4 text-right font-semibold uppercase">Financial Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(city => (
                <tr key={city.rank} className="hover:bg-white/2">
                  <td className="py-3.5 px-4 text-slate-500 font-bold font-heading">{city.rank}</td>
                  <td className="py-3.5 px-4 text-white font-medium">{city.name}</td>
                  <td className="py-3.5 px-4 text-slate-400">{city.state}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`font-heading font-bold text-sm ${city.risk > 80 ? "text-red-400" : "text-yellow-400"}`}>{city.risk}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-orange-400 font-bold font-heading">{city.loss}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CityExplorer;
