import React, { useRef, useState } from 'react';
import { UploadCloud, FileCheck2 } from 'lucide-react';

interface FileDropProps {
  id?: string;
  name?: string;
  accept?: string;
  required?: boolean;
  className?: string;
  hint?: string;
  maxSizeMB?: number;
  onChange?: (file: File | null) => void;
}

/**
 * Drag-and-drop file picker that keeps a real <input type="file"> underneath.
 * Existing code that reads `document.getElementById(id).files` or
 * `form.elements.namedItem(name)` continues to work unchanged.
 */
const FileDrop: React.FC<FileDropProps> = ({
  id,
  name,
  accept = 'image/*',
  required,
  className = '',
  hint = 'PNG, JPG or WEBP',
  maxSizeMB = 10,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (file: File): string | null => {
    if (accept.startsWith('image') && !file.type.startsWith('image/')) {
      return 'Only image files are allowed.';
    }
    if (accept.startsWith('video') && !file.type.startsWith('video/')) {
      return 'Only video files are allowed.';
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File is too large (max ${maxSizeMB} MB).`;
    }
    return null;
  };

  const applyFile = (file: File | null) => {
    if (!file) return;
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    if (inputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(file);
      inputRef.current.files = dt.files;
    }
    setFileName(file.name);
    onChange?.(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={fileName ? `Selected file: ${fileName}` : 'Drag and drop a file or click to browse'}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-3 py-4 text-center cursor-pointer transition-all outline-none ${
        error
          ? 'border-red-500/70 bg-red-500/10'
          : isDragging
            ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/30'
            : 'border-slate-700 bg-slate-950 hover:border-slate-500 focus-visible:border-amber-400/60'
      } ${className}`}
    >
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept={accept}
        required={required}
        className="sr-only"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
      />
      {fileName && !error ? (
        <FileCheck2 className="size-4 text-emerald-400" />
      ) : (
        <UploadCloud className={`size-4 transition-colors ${isDragging ? 'text-amber-400' : error ? 'text-red-400' : 'text-slate-500'}`} />
      )}
      <p className={`text-xs font-medium truncate max-w-full ${error ? 'text-red-400' : fileName ? 'text-emerald-300' : 'text-slate-400'}`}>
        {error || fileName || 'Drag & drop a file here, or click to browse'}
      </p>
      <p className="text-[10px] text-slate-600">
        {fileName && !error ? 'Selected — drop another file to replace' : `Max ${maxSizeMB} MB · ${hint}`}
      </p>
    </div>
  );
};

export default FileDrop;
