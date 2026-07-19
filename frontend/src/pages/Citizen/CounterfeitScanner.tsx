/**
 * CounterfeitScanner.tsx — Citizen Portal
 * AI-powered banknote counterfeit detection via image upload.
 */
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Banknote, Upload, X, CheckCircle, AlertTriangle, Loader2,
  Camera, History, Shield, ChevronRight,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useScanCounterfeit, useRecentScans } from "@/hooks/useCitizenData";
import type { CounterfeitScanResult } from "@/services/citizenService";
import { AICounterfeitExplanation } from "@/components/citizen/AICounterfeitExplanation";

const DENOMINATIONS = [10, 20, 50, 100, 200, 500, 2000];

// ─── Result Display ───────────────────────────────────────────────────────────
const ScanResult = ({ result }: { result: CounterfeitScanResult }) => {
  const isGenuine = result.is_genuine;
  const passedPct = Math.round((result.security_features_passed / result.security_features_checked) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel rounded-2xl border p-6 ${
        isGenuine ? "border-green-400/20 bg-green-400/3" : "border-red-500/20 bg-red-500/3"
      }`}
    >
      {/* Verdict */}
      <div className="flex items-center gap-3 mb-5">
        <div className={`p-3 rounded-2xl ${isGenuine ? "bg-green-400/10 border border-green-400/20" : "bg-red-400/10 border border-red-400/20"}`}>
          {isGenuine
            ? <CheckCircle size={24} className="text-green-400" />
            : <AlertTriangle size={24} className="text-red-400" />
          }
        </div>
        <div>
          <p className={`font-heading font-bold text-xl ${isGenuine ? "text-green-400" : "text-red-400"}`}>
            {isGenuine ? "✅ Genuine Currency" : "❌ Likely Counterfeit"}
          </p>
          <p className="text-slate-400 text-xs mt-0.5">
            ₹{result.denomination} note • {result.confidence}% confidence
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-white font-heading font-bold text-xl">{passedPct}%</p>
          <p className="text-slate-500 text-xs">Features passed</p>
        </div>
      </div>

      {/* Feature checks */}
      <div className="space-y-2 mb-5">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">
          Security Feature Analysis
        </p>
        {result.details.map((d, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-start gap-3 px-3 py-2.5 rounded-xl bg-white/3 border border-white/5"
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${d.passed ? "bg-green-400/10" : "bg-red-400/10"}`}>
              {d.passed
                ? <CheckCircle size={11} className="text-green-400" />
                : <X size={11} className="text-red-400" />
              }
            </div>
            <div>
              <p className="text-white text-xs font-medium">{d.feature}</p>
              <p className="text-slate-500 text-xs">{d.note}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Warning */}
      {!isGenuine && (
        <div className="p-4 bg-red-400/5 border border-red-400/15 rounded-xl text-xs text-slate-400 leading-relaxed">
          ⚠️ <strong className="text-red-400">Do not accept or circulate this note.</strong> Report it to your nearest bank or police station and call the Cybercrime Helpline at <a href="tel:1930" className="text-red-400 font-bold hover:underline">1930</a>.
        </div>
      )}

      {/* Gemini Explanation */}
      <AICounterfeitExplanation result={result} />
    </motion.div>
  );
};

// ─── Drop zone ────────────────────────────────────────────────────────────────
const DropZone = ({
  preview, onFile, onClear, denomination, onDenomination,
}: {
  preview: string | null;
  onFile: (f: File) => void;
  onClear: () => void;
  denomination: number;
  onDenomination: (n: number) => void;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) onFile(file);
  }, [onFile]);

  return (
    <div className="space-y-4">
      {/* Denomination selector */}
      <div>
        <p className="text-xs text-slate-400 mb-2">Select Denomination</p>
        <div className="flex flex-wrap gap-2">
          {DENOMINATIONS.map((d) => (
            <button
              key={d}
              onClick={() => onDenomination(d)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                denomination === d
                  ? "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan"
                  : "border-white/10 text-slate-400 hover:text-white hover:border-white/20"
              }`}
            >
              ₹{d}
            </button>
          ))}
        </div>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !preview && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl transition-all overflow-hidden ${
          dragging ? "border-accent-cyan bg-accent-cyan/5" :
          preview ? "border-white/10" :
          "border-white/10 hover:border-accent-cyan/30 cursor-pointer"
        }`}
        style={{ minHeight: 200 }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />

        {preview ? (
          <div className="relative">
            <img src={preview} alt="Banknote preview" className="w-full max-h-64 object-contain bg-black/20" />
            <button
              onClick={(e) => { e.stopPropagation(); onClear(); }}
              className="absolute top-3 right-3 w-7 h-7 bg-red-400/80 backdrop-blur rounded-full flex items-center justify-center text-white"
              aria-label="Remove image"
            >
              <X size={13} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <motion.div
              animate={{ y: dragging ? -8 : 0 }}
              className="w-14 h-14 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center mb-4"
            >
              <Upload size={24} className="text-accent-cyan" />
            </motion.div>
            <p className="text-white font-medium text-sm mb-1">
              Drop banknote image here
            </p>
            <p className="text-slate-500 text-xs">or click to browse · JPG, PNG, WEBP</p>
          </div>
        )}
      </div>

      {/* Camera shortcut */}
      <button
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 py-2.5 border border-white/10 rounded-xl text-sm text-slate-400 hover:text-white hover:border-white/20 transition-all"
      >
        <Camera size={14} />
        Take Photo
      </button>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const CounterfeitScanner = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [denomination, setDenomination] = useState(500);
  const [result, setResult] = useState<CounterfeitScanResult | null>(null);

  const { mutateAsync: scan, isPending } = useScanCounterfeit();
  const { data: history } = useRecentScans();

  const handleFile = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const handleClear = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setResult(null);
  };

  const handleScan = async () => {
    if (!file) return;
    try {
      const res = await scan({ file, denomination });
      setResult(res);
    } catch {
      // handled globally
    }
  };

  return (
    <DashboardLayout
      title="Counterfeit Scanner"
      breadcrumbs={[{ label: "Home" }, { label: "Counterfeit Scanner" }]}
    >
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="glass-panel rounded-3xl p-7 border border-white/8 bg-gradient-to-br from-yellow-400/5 to-orange-400/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-2xl bg-yellow-400/10 border border-yellow-400/20">
              <Banknote size={24} className="text-yellow-400" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-white text-xl">AI Counterfeit Detector</h1>
              <p className="text-slate-400 text-xs">Upload a photo of any Indian banknote to verify authenticity</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">
            Our AI checks 15+ security features including watermarks, security threads, microprinting, and UV features.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Upload */}
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-panel rounded-2xl p-5 border border-white/8">
              <DropZone
                preview={preview}
                onFile={handleFile}
                onClear={handleClear}
                denomination={denomination}
                onDenomination={setDenomination}
              />

              <motion.button
                onClick={handleScan}
                disabled={!file || isPending}
                whileHover={{ scale: !file || isPending ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-4 flex items-center justify-center gap-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 text-[#081120] font-heading font-bold py-3.5 rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <><Loader2 size={15} className="animate-spin" /> Scanning with AI…</>
                ) : (
                  <><Shield size={15} /> Scan for Counterfeit</>
                )}
              </motion.button>
            </div>

            <AnimatePresence>
              {result && <ScanResult result={result} />}
            </AnimatePresence>
          </div>

          {/* Right: Guide + History */}
          <div className="space-y-5">
            {/* Photo guide */}
            <div className="glass-panel rounded-2xl p-4 border border-white/5">
              <h3 className="font-heading font-semibold text-white text-xs mb-3 flex items-center gap-2">
                <Camera size={13} className="text-accent-cyan" /> Photo Tips
              </h3>
              <ul className="space-y-2">
                {[
                  "Place note flat on a dark surface",
                  "Use good lighting, avoid glare",
                  "Capture both sides clearly",
                  "Keep image sharp and in focus",
                  "Full note must be visible",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                    <span className="text-yellow-400 flex-shrink-0">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recent scans */}
            {history && history.length > 0 && (
              <div className="glass-panel rounded-2xl p-4 border border-white/5">
                <h3 className="font-heading font-semibold text-white text-xs mb-3 flex items-center gap-2">
                  <History size={13} className="text-slate-500" /> Recent Scans
                </h3>
                <div className="space-y-2">
                  {history.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/3 border border-white/5">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.is_genuine ? "bg-green-400" : "bg-red-400"}`} />
                      <span className="text-xs text-slate-400 flex-1">₹{item.denomination} note</span>
                      <span className={`text-[10px] font-semibold ${item.is_genuine ? "text-green-400" : "text-red-400"}`}>
                        {item.is_genuine ? "GENUINE" : "FAKE"}
                      </span>
                      <ChevronRight size={10} className="text-slate-600" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CounterfeitScanner;
