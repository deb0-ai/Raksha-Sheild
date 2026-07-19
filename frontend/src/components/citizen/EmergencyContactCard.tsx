/**
 * EmergencyContactCard.tsx
 * Quick-access emergency contacts widget.
 */
import { motion } from "framer-motion";
import { Phone, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

const CONTACTS = [
  { name: "National Cybercrime Helpline", number: "1930", color: "text-red-400 bg-red-400/10 border-red-400/20", priority: true },
  { name: "Women Helpline", number: "1091", color: "text-pink-400 bg-pink-400/10 border-pink-400/20", priority: false },
  { name: "Police Emergency", number: "112", color: "text-accent-blue bg-accent-blue/10 border-accent-blue/20", priority: false },
];

export const EmergencyContactCard = () => {
  return (
    <div className="glass-panel rounded-2xl border border-red-400/10 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-red-400/3">
        <div className="flex items-center gap-2">
          <Phone size={14} className="text-red-400" />
          <h3 className="font-heading font-semibold text-white text-sm">Emergency Contacts</h3>
        </div>
        <Link to="/citizen/emergency" className="text-xs text-accent-cyan hover:underline flex items-center gap-1">
          All contacts <ExternalLink size={10} />
        </Link>
      </div>

      <div className="p-3 space-y-2">
        {CONTACTS.map((contact, i) => (
          <motion.a
            key={i}
            href={`tel:${contact.number}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.02 }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer ${contact.color} transition-all`}
          >
            <div className="flex items-center gap-3">
              <Phone size={14} />
              <div>
                <p className="text-xs font-semibold text-white">{contact.name}</p>
                {contact.priority && (
                  <p className="text-[10px] opacity-60">24×7 Available</p>
                )}
              </div>
            </div>
            <span className="font-heading font-bold text-base">{contact.number}</span>
          </motion.a>
        ))}
      </div>
    </div>
  );
};

export default EmergencyContactCard;
