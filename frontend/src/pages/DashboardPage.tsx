import React, { useState, useEffect } from 'react';
import { FileUpload } from '../components/FileUpload';
import { StatementSummary } from '../components/StatementSummary';
import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { TransactionTable } from '../components/TransactionTable';
import { StatementDetailResponse } from '../types';
import { api } from '../api/client';
import { UploadCloud, Layers } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [activeStatement, setActiveStatement] = useState<StatementDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState<boolean>(true);

  useEffect(() => {
    const loadLatest = async () => {
      try {
        const list = await api.getStatements();
        if (list && list.length > 0) {
          const latestId = list[0].id;
          const detail = await api.getStatementDetail(latestId);
          setActiveStatement(detail);
          setShowUpload(false);
        }
      } catch (err) {
        console.error('Failed to load statements:', err);
      }
    };

    loadLatest();
  }, []);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.uploadStatement(file);
      setActiveStatement(response);
      setShowUpload(false);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(
        err.response?.data?.detail || 'Failed to upload and process bank statement PDF.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Action */}
      {activeStatement && !showUpload && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Layers className="w-4 h-4 text-orange-600" />
            <span>Active View: <span className="text-slate-900 font-bold">{activeStatement.filename}</span></span>
          </div>

          <button
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-all duration-200 shadow-xs cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Another Statement PDF</span>
          </button>
        </div>
      )}

      {/* Upload Zone View */}
      {showUpload || !activeStatement ? (
        <div className="space-y-6">
          {activeStatement && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowUpload(false)}
                className="text-xs text-slate-600 hover:text-slate-900 font-semibold underline"
              >
                Back to Active Statement Dashboard
              </button>
            </div>
          )}
          <FileUpload
            onFileUpload={handleFileUpload}
            isLoading={isLoading}
            error={error}
          />
        </div>
      ) : (
        /* Detailed Statement Dashboard View */
        <div className="space-y-8 animate-fadeIn">
          {/* Statement Metadata & Metric Cards */}
          <StatementSummary statement={activeStatement} />

          {/* Category Spending Breakdown */}
          {activeStatement.summary?.categories && (
            <CategoryBreakdown categories={activeStatement.summary.categories} />
          )}

          {/* Transactions Data Table */}
          <TransactionTable
            transactions={activeStatement.transactions}
            statementId={activeStatement.id}
            filename={activeStatement.filename}
          />
        </div>
      )}
    </div>
  );
};
