import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileText, AlertCircle, Loader2, CheckCircle2, ScanLine } from 'lucide-react';
import { animateHeroEntrance } from '../utils/animations';

interface FileUploadProps {
  onFileUpload: (file: File) => Promise<void>;
  isLoading: boolean;
  error?: string | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading, error }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dropZoneRef.current) {
      animateHeroEntrance(dropZoneRef.current);
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        setSelectedFile(file);
        onFileUpload(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      onFileUpload(file);
    }
  };

  return (
    <div ref={dropZoneRef} className="w-full max-w-4xl mx-auto py-4">
      {/* Title & Tagline */}
      <div className="text-center mb-6">
        <h1 className="text-[clamp(1.35rem,2.5vw,2.15rem)] font-bold text-slate-900 tracking-tight mb-2 leading-tight">
          Process Bank Statements With High Precision & Privacy
        </h1>

        <p className="text-slate-600 text-xs md:text-sm max-w-xl mx-auto font-normal">
          Upload any text-based or scanned image PDF. Our hybrid rule engine & TF-IDF model extracts transactions and categorizes spending instantly without third-party APIs.
        </p>
      </div>

      {/* Pure White File Upload Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative bg-white border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all duration-300 cursor-pointer shadow-sm group ${
          isDragOver
            ? 'border-orange-500 bg-orange-50/40 scale-[1.01]'
            : 'border-slate-300 hover:border-orange-500 hover:bg-orange-50/20'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-semibold text-slate-900">Analyzing & Classifying PDF...</p>
                <p className="text-xs text-slate-500">Extracting tables, parsing dates, and applying TF-IDF categorizer</p>
              </div>
            </div>
          ) : (
            <>
              <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 group-hover:scale-110 group-hover:bg-orange-100 transition-all duration-300 shadow-xs">
                <UploadCloud className="w-10 h-10 text-orange-600" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900">
                  Drag & Drop Bank Statement PDF
                </h3>
                <p className="text-xs md:text-sm text-slate-600">
                  or <span className="text-orange-600 font-semibold underline cursor-pointer hover:text-orange-700">browse files</span> from your computer
                </p>
              </div>

              {/* Supported types pill */}
              <div className="flex items-center gap-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                  <FileText className="w-3.5 h-3.5 text-orange-600" />
                  <span>Text PDFs (pdfplumber)</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                  <ScanLine className="w-3.5 h-3.5 text-amber-600" />
                  <span>Scanned PDFs (Tesseract OCR)</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Selected file notification */}
        {selectedFile && !isLoading && !error && (
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};
