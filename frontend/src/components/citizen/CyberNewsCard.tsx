/**
 * CyberNewsCard.tsx
 * Daily AI safety tips and scam awareness widget.
 */
import { motion } from "framer-motion";
import { Lightbulb, Shield, AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const TIPS = [
  {
    icon: <Lightbulb size={14} className="text-yellow-400" />,
    tag: "Today's Tip",
    tagColor: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    title: "Never share OTPs with anyone",
    desc: "Bank officials, police, or government agencies never ask for OTPs. Hang up immediately if asked.",
  },
  {
    icon: <AlertTriangle size={14} className="text-red-400" />,
    tag: "Scam Alert",
    tagColor: "text-red-400 bg-red-400/10 border-red-400/20",
    title: "Digital Arrest Fraud Rising",
    desc: "Fraudsters impersonate CBI/ED officers threatening arrest via video calls. Real agencies never do this.",
  },
  {
    icon: <Shield size={14} className="text-accent-cyan" />,
    tag: "Best Practice",
    tagColor: "text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20",
    title: "Verify before you transfer",
    desc: "Always verify the identity of the recipient before any UPI transfer, even for small amounts.",
  },
];

export const CyberNewsCard = () => {
  return (
    <div className="glass-panel rounded-2xl border border-white/5">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Lightbulb size={15} className="text-yellow-400" />
          <h3 className="font-heading font-semibold text-white text-sm">Safety Briefing</h3>
        </div>
        <Link to="/citizen/safety-tips" className="text-xs text-accent-cyan hover:underline flex items-center gap-1">
          More tips <ArrowRight size={11} />
        </Link>
      </div>

      <div className="divide-y divide-white/5">
        {TIPS.map((tip, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="px-5 py-4 hover:bg-white/3 transition-colors"
          >
            <div className="flex items-center gap-2 mb-2">
              {tip.icon}
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${tip.tagColor}`}>
                {tip.tag}
              </span>
            </div>
            <p className="text-white text-sm font-medium mb-1">{tip.title}</p>
            <p className="text-slate-500 text-xs leading-relaxed">{tip.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CyberNewsCard;
