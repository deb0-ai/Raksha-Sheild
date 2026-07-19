/**
 * AIAccuracyCard.tsx
 * Details scam detection and counterfeit verification model indices.
 */
import { BrainCircuit, Cpu } from "lucide-react";

export const AIAccuracyCard = () => {
  const models = [
    { name: "Scam Detection Engine", type: "NLP / BERT", accuracy: 94.5, time: "42ms" },
    { name: "QR / Counterfeit Image Scanner", type: "CNN / ResNet", accuracy: 91.2, time: "110ms" },
    { name: "Forensic Entity Graph Engine", type: "GCN", accuracy: 88.7, time: "85ms" },
  ];

  return (
    <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <BrainCircuit size={15} className="text-accent-purple" />
        <h3 className="text-white font-heading font-semibold text-xs">AI Model Metrics</h3>
      </div>

      <div className="space-y-3">
        {models.map((mod, i) => (
          <div key={i} className="flex justify-between items-center text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0">
            <div>
              <p className="text-white font-bold leading-none mb-1">{mod.name}</p>
              <p className="text-slate-500 text-[10px]">{mod.type} · Latency: {mod.time}</p>
            </div>
            <div className="text-right">
              <span className="text-accent-purple font-heading font-bold text-sm">{mod.accuracy}%</span>
              <p className="text-slate-600 text-[9px]">Accuracy</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AIAccuracyCard;
