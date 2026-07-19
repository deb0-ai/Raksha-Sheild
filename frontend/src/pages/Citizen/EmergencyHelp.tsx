/**
 * EmergencyHelp.tsx — Citizen Portal
 * Emergency contacts, cyber helplines, and nearest cyber police station finder.
 */
import { motion } from "framer-motion";
import { Phone, Shield, MapPin, ExternalLink, AlertTriangle, Copy, CheckCircle } from "lucide-react";
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Contact {
  name: string;
  number: string;
  description: string;
  category: string;
  available: string;
  gradient: string;
  iconColor: string;
}

const CONTACTS: Contact[] = [
  {
    name: "National Cybercrime Helpline",
    number: "1930",
    description: "Report all cybercrime incidents including online fraud, phishing, and identity theft.",
    category: "Cybercrime",
    available: "24×7 Available",
    gradient: "from-red-500/20 to-red-900/10",
    iconColor: "text-red-400",
  },
  {
    name: "Women Helpline",
    number: "1091",
    description: "For women facing online harassment, stalking, morphed content, or sextortion.",
    category: "Women Safety",
    available: "24×7 Available",
    gradient: "from-pink-500/20 to-purple-900/10",
    iconColor: "text-pink-400",
  },
  {
    name: "Police Emergency",
    number: "112",
    description: "All India emergency police response for immediate physical threat situations.",
    category: "Emergency",
    available: "24×7 Available",
    gradient: "from-blue-500/20 to-blue-900/10",
    iconColor: "text-blue-400",
  },
  {
    name: "Cyber Dost (CERT-In)",
    number: "1800-11-4949",
    description: "Government's cyber safety helpline for awareness, guidance, and reporting.",
    category: "Cyber Awareness",
    available: "Mon–Sat, 9AM–6PM",
    gradient: "from-accent-cyan/20 to-accent-blue/10",
    iconColor: "text-accent-cyan",
  },
  {
    name: "Banking Ombudsman",
    number: "14448",
    description: "Report banking fraud, unauthorized transactions, and UPI scam complaints.",
    category: "Banking Fraud",
    available: "Mon–Fri, 9AM–5PM",
    gradient: "from-green-500/20 to-emerald-900/10",
    iconColor: "text-green-400",
  },
  {
    name: "RBI Fraud Helpline",
    number: "14440",
    description: "Reserve Bank of India helpline for financial fraud and suspicious transactions.",
    category: "Financial",
    available: "Mon–Sat, 9AM–6PM",
    gradient: "from-yellow-500/20 to-orange-900/10",
    iconColor: "text-yellow-400",
  },
];

const STATE_CYBER_CELLS: { state: string; email: string; website: string }[] = [
  { state: "Maharashtra", email: "cybercrime@mahapolice.gov.in", website: "https://cybercrime.mahapolice.gov.in" },
  { state: "Delhi", email: "cybercell@delhipolice.gov.in", website: "https://delhipolice.gov.in" },
  { state: "Karnataka", email: "cyber.police@ksp.gov.in", website: "https://ksp.gov.in" },
  { state: "Tamil Nadu", email: "cc.commissioner@tnpolice.gov.in", website: "https://tncybercrime.gov.in" },
  { state: "Telangana", email: "cybercrime@tspolice.gov.in", website: "https://cybercrime.telangana.gov.in" },
  { state: "Uttar Pradesh", email: "cybercell@uppolice.gov.in", website: "https://www.uppolice.gov.in" },
];

// Copy-to-clipboard button
const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-lg text-slate-500 hover:text-accent-cyan transition-colors"
      aria-label="Copy number"
    >
      {copied ? <CheckCircle size={13} className="text-green-400" /> : <Copy size={13} />}
    </button>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const EmergencyHelp = () => {
  return (
    <DashboardLayout
      title="Emergency Help"
      breadcrumbs={[{ label: "Home" }, { label: "Emergency Help" }]}
    >
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        {/* Alert banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 p-5 bg-red-500/10 border border-red-500/20 rounded-2xl"
        >
          <AlertTriangle size={24} className="text-red-400 flex-shrink-0 animate-pulse" />
          <div>
            <p className="text-red-400 font-heading font-bold text-base">
              In immediate danger? Call 112 now
            </p>
            <p className="text-slate-400 text-sm mt-0.5">
              For online fraud, call the National Cybercrime Helpline: <span className="text-white font-bold">1930</span>
            </p>
          </div>
          <a
            href="tel:1930"
            className="ml-auto flex-shrink-0 flex items-center gap-2 bg-red-500 text-white font-heading font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-red-600 transition-colors"
          >
            <Phone size={15} />
            Call 1930
          </a>
        </motion.div>

        {/* Helpline Cards */}
        <div>
          <h2 className="font-heading font-bold text-white text-lg mb-4">Cyber Helplines</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONTACTS.map((contact, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -4 }}
                className={`glass-panel rounded-2xl border border-white/8 p-5 bg-gradient-to-br ${contact.gradient} transition-all`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 border border-white/8 ${contact.iconColor}`}>
                      {contact.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CopyButton text={contact.number} />
                  </div>
                </div>

                <p className="font-heading font-semibold text-white text-sm mb-1">{contact.name}</p>
                <p className="text-slate-400 text-xs leading-relaxed mb-4">{contact.description}</p>

                <div className="flex items-center justify-between">
                  <p className="text-slate-600 text-xs">{contact.available}</p>
                  <a
                    href={`tel:${contact.number.replace(/-/g, "")}`}
                    className={`flex items-center gap-1.5 font-heading font-bold text-base hover:scale-105 transition-transform ${contact.iconColor}`}
                  >
                    <Phone size={14} />
                    {contact.number}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* State Cyber Cells */}
        <div>
          <h2 className="font-heading font-bold text-white text-lg mb-4 flex items-center gap-2">
            <MapPin size={18} className="text-accent-cyan" />
            State Cyber Crime Cells
          </h2>
          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
            <div className="hidden sm:grid grid-cols-3 px-5 py-3 border-b border-white/5 bg-white/3 text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>State</span>
              <span>Email</span>
              <span>Portal</span>
            </div>
            {STATE_CYBER_CELLS.map((cell, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.06 }}
                className="flex flex-col sm:grid sm:grid-cols-3 items-start sm:items-center gap-1 sm:gap-0 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Shield size={12} className="text-accent-blue flex-shrink-0" />
                  <span className="text-white text-sm font-medium">{cell.state}</span>
                </div>
                <a href={`mailto:${cell.email}`} className="text-accent-cyan text-xs hover:underline truncate">
                  {cell.email}
                </a>
                <a
                  href={cell.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Visit Portal <ExternalLink size={10} />
                </a>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Online Reporting Portal */}
        <div className="glass-panel rounded-2xl p-6 border border-accent-cyan/15 bg-accent-cyan/3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
            <div>
              <h3 className="font-heading font-bold text-white text-base mb-1">File Online FIR</h3>
              <p className="text-slate-400 text-sm">
                File a cybercrime complaint directly on the National Cybercrime Reporting Portal — available 24×7.
              </p>
            </div>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-6 py-3 rounded-xl text-sm hover:scale-105 transition-transform flex-shrink-0"
            >
              <ExternalLink size={14} />
              cybercrime.gov.in
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmergencyHelp;
