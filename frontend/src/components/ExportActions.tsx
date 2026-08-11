import React, { useState } from 'react';
import { FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { api } from '../api/client';

interface ExportActionsProps {
  statementId: number;
  filename: string;
}

export const ExportActions: React.FC<ExportActionsProps> = ({ statementId, filename }) => {
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  const handleExport = async (format: 'csv' | 'excel') => {
    try {
      if (format === 'csv') setIsExportingCsv(true);
      else setIsExportingExcel(true);

      await api.exportStatement(statementId, format, filename);
    } catch (err) {
      console.error(`Failed to export ${format}:`, err);
    } finally {
      if (format === 'csv') setIsExportingCsv(false);
      else setIsExportingExcel(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Export CSV Button - Warm Orange */}
      <button
        onClick={() => handleExport('csv')}
        disabled={isExportingCsv}
        className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-all duration-200 active:scale-95 shadow-xs disabled:opacity-50 cursor-pointer"
      >
        {isExportingCsv ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <FileText className="w-3.5 h-3.5" />
        )}
        <span>Export CSV</span>
      </button>

      {/* Export Excel Button - Obsidian Slate */}
      <button
        onClick={() => handleExport('excel')}
        disabled={isExportingExcel}
        className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white transition-all duration-200 active:scale-95 shadow-xs disabled:opacity-50 cursor-pointer"
      >
        {isExportingExcel ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
        )}
        <span>Export Excel</span>
      </button>
    </div>
  );
};
