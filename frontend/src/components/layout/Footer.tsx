import { Shield, Github, ExternalLink } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-[#060D1A] px-6 py-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <Shield size={12} className="text-accent-cyan" />
          <span>Raksha Shield</span>
          <span className="text-slate-700">•</span>
          <span>AI Unified Cyber Fraud Intelligence Platform</span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span>v1.0.0</span>
          <span className="text-slate-700">•</span>
          <a
            href="/docs"
            className="hover:text-accent-cyan transition-colors flex items-center gap-1"
          >
            API Docs <ExternalLink size={10} />
          </a>
          <span className="text-slate-700">•</span>
          <span>Built for Smart India Hackathon 2026</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
