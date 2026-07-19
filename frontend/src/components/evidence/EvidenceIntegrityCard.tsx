/**
 * EvidenceIntegrityCard.tsx
 * Details file validation status and digital forensics cryptographic markers.
 */
import { CheckCircle2, ShieldAlert, Key } from "lucide-react";
import type { EvidenceItem } from "@/services/evidenceVaultService";

const STATIC_EVIDENCE: EvidenceItem = {
  id: "f1",
  filename: "whatsapp_payment_receipt.png",
  category: "Transaction Receipt",
  file_size: 1024 * 350,
  uploaded_by: "Rajesh Sharma",
  uploaded_at: new Date().toISOString(),
  sha256_hash: "3a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e9d0c1b8f3b201a4e5c6d7b",
  integrity_passed: true,
};

export const EvidenceIntegrityCard = () => {
  const file = STATIC_EVIDENCE;

  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Key size={14} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Evidence Security Metadata</h3>
      </div>

      <div className="space-y-3.5 text-xs">
        {/* Integrity badge */}
        <div className={`p-3 rounded-xl border flex items-center gap-2 ${
          file.integrity_passed ? "bg-green-400/5 border-green-400/15 text-green-400" : "bg-red-400/5 border-red-400/15 text-red-400"
        }`}>
          {file.integrity_passed ? <CheckCircle2 size={13} /> : <ShieldAlert size={13} />}
          <span className="font-semibold text-[10px] uppercase tracking-wider">
            {file.integrity_passed ? "Cryptographic Checksum Passed" : "Tamper Mismatch Warning"}
          </span>
        </div>

        {/* Info */}
        <div className="space-y-2">
          {[
            { label: "File Name", value: file.filename },
            { label: "Category", value: file.category },
            { label: "SHA-256 Hash", value: file.sha256_hash, fontMono: true },
            { label: "File Size", value: `${(file.file_size / 1024).toFixed(1)} KB` },
          ].map((item, i) => (
            <div key={i} className="border-b border-white/5 pb-2 last:border-0 last:pb-0">
              <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider block mb-0.5">{item.label}</span>
              <span className={`text-slate-300 ${item.fontMono ? "font-mono text-[9px] break-all leading-normal" : ""}`}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EvidenceIntegrityCard;
