import React, { useState, useEffect } from 'react';
import { Statement } from '../types';
import { api } from '../api/client';
import { DownloadCloud, Building2, Calendar, Loader2, Inbox } from 'lucide-react';
import { ExportActions } from '../components/ExportActions';

export const ExportsPage: React.FC = () => {
  const [statements, setStatements] = useState<Statement[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchStatements = async () => {
      try {
        const list = await api.getStatements();
        setStatements(list);
      } catch (err) {
        console.error('Failed to fetch export vault:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatements();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Export & Download Vault</h1>
        <p className="text-xs text-slate-500 mt-1">
          Stream CSV and Excel transaction files formatted with categorized line items directly to your browser
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
          <p className="text-xs text-slate-500 mt-2 font-medium">Loading export vault...</p>
        </div>
      ) : statements.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <Inbox className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Export Vault Empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Upload a bank statement PDF to generate downloadable CSV & Excel spreadsheets.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DownloadCloud className="w-5 h-5 text-orange-600" />
              <h3 className="text-lg font-bold text-slate-900">Available File Downloads</h3>
            </div>
            <span className="text-xs text-slate-500">{statements.length} Exportable Statements</span>
          </div>

          <div className="divide-y divide-slate-200">
            {statements.map((stmt) => (
              <div
                key={stmt.id}
                className="p-6 hover:bg-slate-50 transition-colors flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-slate-900">{stmt.bank_name || 'Bank Statement'}</h4>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        {stmt.transaction_count} items
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{stmt.filename}</p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Uploaded {new Date(stmt.created_at).toLocaleString()}</span>
                    </p>
                  </div>
                </div>

                {/* Export triggers */}
                <ExportActions statementId={stmt.id} filename={stmt.filename} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
