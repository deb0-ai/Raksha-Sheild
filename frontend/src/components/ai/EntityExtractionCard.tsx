/**
 * EntityExtractionCard.tsx
 * Lists suspect indicators like UPI, account numbers, and phone handles.
 */
import { motion } from "framer-motion";
import { Link, Phone, Mail, Building2, User, Key } from "lucide-react";

const entityIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "phone": return <Phone size={11} />;
    case "email": return <Mail size={11} />;
    case "upi": return <Key size={11} />;
    case "bank": case "account": return <Building2 size={11} />;
    case "url": case "website": return <Link size={11} />;
    default: return <User size={11} />;
  }
};

interface EntityExtractionCardProps {
  entities?: { type: string; value: string }[];
}

export const EntityExtractionCard = ({ entities = [] }: EntityExtractionCardProps) => {
  if (entities.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500 text-xs">
        No suspect indicator identifiers extracted from the scanned content.
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-4">
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Extracted suspect entities</p>
      <div className="flex flex-wrap gap-2">
        {entities.map((ent, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/4 border border-white/8 rounded-xl text-xs font-mono text-white"
          >
            <span className="text-slate-500">{entityIcon(ent.type)}</span>
            <span>{ent.value}</span>
            <span className="text-[10px] text-accent-cyan uppercase tracking-widest bg-accent-cyan/15 px-1.5 py-0.5 rounded ml-1">
              {ent.type}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default EntityExtractionCard;
