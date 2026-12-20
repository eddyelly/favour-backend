import React, { useRef, useState } from 'react';
import { Upload, FileText, Image as ImageIcon, CheckCircle, X } from 'lucide-react';

export interface AttachmentFile {
  name: string;
  size: string;
  type: string; // e.g. 'application/pdf', 'image/png', etc.
  file?: File;
}

interface AttachmentUploadProps {
  label?: string;
  helperText?: string;
  value?: string; // filename or label
  onChange?: (fileName: string, file?: File) => void;
  accept?: string;
  required?: boolean;
  className?: string;
}

const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.pdf'];
const DEFAULT_ACCEPT = '.png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf';

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export const isValidAttachment = (file: File): boolean => {
  const name = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
};

export const AttachmentUpload: React.FC<AttachmentUploadProps> = ({
  label = 'Attach File / Document',
  helperText = 'Allowed formats: PNG, JPG, JPEG, PDF (max 15MB)',
  value,
  onChange,
  accept = DEFAULT_ACCEPT,
  required = false,
  className = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<AttachmentFile | null>(() => {
    if (value) {
      const isImg = /\.(png|jpe?g)$/i.test(value);
      return {
        name: value,
        size: 'Attached file',
        type: isImg ? 'image/jpeg' : 'application/pdf',
      };
    }
    return null;
  });
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    setError(null);
    if (!file) return;

    if (!isValidAttachment(file)) {
      setError('Invalid format. Please upload a PNG, JPG, JPEG, or PDF file.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('File size exceeds the 15MB limit.');
      return;
    }

    const fileMeta: AttachmentFile = {
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type,
      file,
    };

    setSelectedFile(fileMeta);
    onChange?.(file.name, file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFile(file);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange?.('', undefined);
  };

  const isImage = selectedFile && (
    selectedFile.type.startsWith('image/') ||
    /\.(png|jpe?g)$/i.test(selectedFile.name)
  );

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-stone-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="hidden"
      />

      {!selectedFile?.name ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-stone-200 hover:border-indigo-400 bg-stone-50/60 hover:bg-indigo-50/20 rounded-xl p-3.5 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Upload size={16} />
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-800">
                Click to attach file <span className="text-stone-400 font-normal">or drag &amp; drop</span>
              </p>
              <p className="text-[11px] text-stone-500">{helperText}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-indigo-600 px-2.5 py-1 bg-white border border-stone-200 rounded-lg group-hover:border-indigo-300">
            Browse
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between p-3 rounded-xl border border-indigo-200 bg-indigo-50/40 text-xs">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-white border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
              {isImage ? <ImageIcon size={15} /> : <FileText size={15} />}
            </div>
            <div className="truncate">
              <p className="font-bold text-stone-900 truncate font-mono text-[11px]">{selectedFile.name}</p>
              <p className="text-[10px] text-stone-500 flex items-center gap-1">
                <CheckCircle size={10} className="text-emerald-600 shrink-0" />
                {selectedFile.size} • Ready
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[11px] font-semibold text-indigo-700 hover:text-indigo-900 px-2 py-1 rounded hover:bg-white"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="p-1 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-white transition-colors"
              title="Remove attachment"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
    </div>
  );
};
