/**
 * EvidenceUploader.tsx
 * Drag and drop evidence uploader using HTML5 drop events.
 * Fully styled government cyber command style.
 */
import { useState } from "react";
import { UploadCloud, File, Trash2, Eye } from "lucide-react";

interface EvidenceUploaderProps {
  onFilesSelected: (files: File[]) => void;
}

export const EvidenceUploader = ({ onFilesSelected }: EvidenceUploaderProps) => {
  const [fileList, setFileList] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const added = Array.from(e.dataTransfer.files);
      const updated = [...fileList, ...added];
      setFileList(updated);
      onFilesSelected(updated);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const added = Array.from(e.target.files);
      const updated = [...fileList, ...added];
      setFileList(updated);
      onFilesSelected(updated);
    }
  };

  const removeFile = (idx: number) => {
    const updated = fileList.filter((_, i) => i !== idx);
    setFileList(updated);
    onFilesSelected(updated);
  };

  return (
    <div className="space-y-4">
      {/* Drop area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          dragActive
            ? "border-accent-cyan bg-accent-cyan/5 shadow-[0_0_12px_rgba(0,240,255,0.1)]"
            : "border-white/10 bg-white/2 hover:border-white/20"
        }`}
      >
        <input
          type="file"
          multiple
          onChange={handleFileInput}
          id="evidence-file-input"
          className="hidden"
          aria-label="Upload evidence files"
        />
        <label htmlFor="evidence-file-input" className="cursor-pointer space-y-2 block">
          <UploadCloud size={32} className="mx-auto text-slate-500" />
          <p className="text-white text-xs font-semibold">Drag & drop files here, or click to browse</p>
          <p className="text-slate-600 text-[10px]">Supports PNG, JPG, PDF, MP4, MP3, DOCX (Max 25MB)</p>
        </label>
      </div>

      {/* File list */}
      {fileList.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {fileList.map((file, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/5 text-xs text-slate-300"
            >
              <div className="flex items-center gap-2 min-w-0">
                <File size={13} className="text-accent-cyan flex-shrink-0" />
                <span className="truncate max-w-[240px] font-mono">{file.name}</span>
                <span className="text-[10px] text-slate-600">({(file.size / 1000).toFixed(0)} KB)</span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="text-slate-600 hover:text-red-400 p-1 rounded hover:bg-white/5 transition-all"
                aria-label="Remove file"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EvidenceUploader;
