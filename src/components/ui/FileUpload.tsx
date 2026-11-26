import React, { useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { formatFileSize } from '@/lib/utils';

interface FileUploadProps {
  label?: string;
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  files: File[];
  onChange: (files: File[]) => void;
  hint?: string;
  error?: string;
}

export function FileUpload({
  label,
  accept = '.pdf,.png,.jpg,.jpeg,.webp,.zip,.docx',
  maxSizeMB = 10,
  multiple = false,
  files,
  onChange,
  hint,
  error,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    const valid = selected.filter((file) => file.size <= maxSizeMB * 1024 * 1024);
    if (multiple) {
      onChange([...files, ...valid]);
    } else {
      onChange(valid.slice(0, 1));
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeAt = (idx: number) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-navy-800">{label}</label>}
      <div
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition-colors hover:border-electric-500 hover:bg-electric-50/40"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-electric-600 shadow-sm ring-1 ring-slate-200">
          <Upload className="h-5 w-5" />
        </div>
        <p className="mt-2.5 text-sm font-semibold text-navy-900">
          Klik untuk memilih file {multiple ? '(bisa lebih dari satu)' : ''}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {hint || `Format didukung: ${accept} • Maksimal ${maxSizeMB} MB`}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleSelect}
          className="hidden"
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-electric-600" />
                <span className="truncate font-medium text-navy-900">{file.name}</span>
                <span className="shrink-0 text-slate-400">({formatFileSize(file.size)})</span>
              </div>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Hapus file"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
