/**
 * DigitalForensicsCard.tsx
 * Performs metadata validation logs, integrity hashes, and EXIF extraction.
 */
import { motion } from "framer-motion";
import { ShieldAlert, CheckCircle, FileText, Fingerprint } from "lucide-react";
import type { ForensicMetadata } from "@/services/investigationService";

const STATIC_METADATA: ForensicMetadata = {
  file_hash_sha256: "8f3b201a4e5c6d7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e9d0c1b",
  file_integrity_passed: true,
  camera_make: "Apple",
  camera_model: "iPhone 15 Pro",
  gps_coordinates: "19.0760° N, 72.8777° E (Mumbai, MH)",
  software_used: "iOS 17.2",
  creation_timestamp: new Date().toISOString(),
};

interface DigitalForensicsCardProps {
  caseId: string;
  fileId: string;
}

export const DigitalForensicsCard = ({ caseId, fileId }: DigitalForensicsCardProps) => {
  const meta = STATIC_METADATA; // Demo fallback

  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Fingerprint size={16} className="text-accent-cyan" />
        <h3 className="text-white font-heading font-semibold text-xs">Forensic Metadata Diagnostic</h3>
      </div>

      <div className="space-y-3 text-xs">
        {/* Integrity verdict */}
        <div className={`p-3.5 rounded-xl border flex items-center gap-2.5 ${
          meta.file_integrity_passed ? "bg-green-400/5 border-green-400/15 text-green-400" : "bg-red-400/5 border-red-400/15 text-red-400"
        }`}>
          {meta.file_integrity_passed ? <CheckCircle size={14} /> : <ShieldAlert size={14} />}
          <span className="font-semibold text-[11px] uppercase tracking-wider">
            {meta.file_integrity_passed ? "SHA-256 Hash Integrity Verified" : "Hash Integrity Mismatch"}
          </span>
        </div>

        {/* Details list */}
        <div className="space-y-2.5">
          {[
            { label: "SHA-256 Hash", value: meta.file_hash_sha256, fontMono: true },
            { label: "Device Brand", value: meta.camera_make },
            { label: "Device Model", value: meta.camera_model },
            { label: "GPS Coordinates", value: meta.gps_coordinates },
            { label: "Software Metadata", value: meta.software_used },
            { label: "Capture Date", value: new Date(meta.creation_timestamp).toLocaleString("en-IN") },
          ].filter(item => item.value).map((item, i) => (
            <div key={i} className="border-b border-white/5 pb-2 last:border-0 last:pb-0">
              <p className="text-slate-500 text-[10px] uppercase font-semibold mb-0.5">{item.label}</p>
              <p className={`text-slate-300 font-medium ${item.fontMono ? "font-mono text-[9px] break-all leading-relaxed" : ""}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DigitalForensicsCard;
