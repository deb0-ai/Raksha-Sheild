/**
 * AttachmentGallery.tsx
 * Lists uploaded evidence attachments with file name, type, and download links.
 */
import { motion } from "framer-motion";
import { Download, Eye, FileText, Image, Video, Music } from "lucide-react";
import type { ComplaintEvidence } from "@/services/complaintService";

const typeIcon = (mimeType: string) => {
  if (mimeType.startsWith("image/")) return <Image size={15} className="text-accent-cyan" />;
  if (mimeType.startsWith("video/")) return <Video size={15} className="text-orange-400" />;
  if (mimeType.startsWith("audio/")) return <Music size={15} className="text-pink-400" />;
  return <FileText size={15} className="text-accent-blue" />;
};

interface AttachmentGalleryProps {
  evidence?: ComplaintEvidence[];
}

export const AttachmentGallery = ({ evidence = [] }: AttachmentGalleryProps) => {
  if (evidence.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500 text-xs">
        No evidence files uploaded to case yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {evidence.map((file, i) => (
        <motion.div
          key={file.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="glass-panel rounded-xl border border-white/5 p-3 flex items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {typeIcon(file.file_type)}
            <div className="min-w-0">
              <p className="text-white font-medium truncate max-w-[160px]">{file.file_name}</p>
              <p className="text-slate-500 text-[10px]">{(file.file_size / 1000).toFixed(0)} KB · {file.uploaded_by}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white transition-colors" aria-label="Preview">
              <Eye size={12} />
            </button>
            <a
              href={file.file_url}
              download
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-accent-cyan transition-colors"
              aria-label="Download"
            >
              <Download size={12} />
            </a>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default AttachmentGallery;
