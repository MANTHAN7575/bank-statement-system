import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Statement, StatementDetailResponse } from '../types';
import { api } from '../api/client';
import { 
  Building2, 
  User, 
  CreditCard, 
  Calendar, 
  Loader2, 
  Inbox, 
  Eye, 
  Trash2, 
  AlertTriangle, 
  X, 
  CheckCircle2 
} from 'lucide-react';
import { TransactionTable } from '../components/TransactionTable';

export const StatementsPage: React.FC = () => {
  const [statements, setStatements] = useState<Statement[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Delete Modal State
  const [stmtToDelete, setStmtToDelete] = useState<Statement | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // View Modal State
  const [selectedStatementDetail, setSelectedStatementDetail] = useState<StatementDetailResponse | null>(null);
  const [isFetchingDetail, setIsFetchingDetail] = useState<boolean>(false);

  const navigate = useNavigate();

  const fetchStatements = async () => {
    try {
      const list = await api.getStatements();
      setStatements(list);
    } catch (err) {
      console.error('Failed to fetch statements history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatements();
  }, []);

  const handleOpenViewModal = async (statementId: number) => {
    setIsFetchingDetail(true);
    try {
      const detail = await api.getStatementDetail(statementId);
      setSelectedStatementDetail(detail);
    } catch (err) {
      console.error('Failed to fetch statement detail:', err);
    } finally {
      setIsFetchingDetail(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!stmtToDelete) return;
    setIsDeleting(true);
    try {
      await api.deleteStatement(stmtToDelete.id);
      setStatements((prev) => prev.filter((s) => s.id !== stmtToDelete.id));
      setToastMessage(`Statement "${stmtToDelete.filename}" deleted successfully.`);
      setTimeout(() => setToastMessage(null), 4000);
      setStmtToDelete(null);
    } catch (err) {
      console.error('Failed to delete statement:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-900 text-white shadow-xl text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Processed Statements Archive</h1>
          <p className="text-xs text-slate-500 mt-1">
            View extracted ledger streams or manage archived bank statements
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="text-xs font-bold px-4 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-colors shadow-xs cursor-pointer"
        >
          + Upload New Statement
        </button>
      </div>

      {/* Archive Grid View */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
          <p className="text-xs text-slate-500 mt-2 font-medium">Loading statements history...</p>
        </div>
      ) : statements.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <Inbox className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Processed Statements Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Upload your first bank statement PDF on the Dashboard to view parsed metadata and classified transaction streams.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-colors shadow-xs cursor-pointer mt-2"
          >
            Go to Upload Dashboard
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {statements.map((stmt) => (
            <div
              key={stmt.id}
              className="bg-white hover:border-slate-300 rounded-xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{stmt.bank_name || 'Bank Statement'}</h3>
                      <p className="text-xs text-slate-500 font-mono font-medium">{stmt.filename}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    {stmt.transaction_count} txns
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-slate-600">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate font-semibold text-slate-800">{stmt.account_holder || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 font-mono">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate font-semibold text-slate-800">{stmt.account_number || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(stmt.created_at).toLocaleDateString()}</span>
                </div>

                {/* View Eye Button & Delete Trash Button */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenViewModal(stmt.id)}
                    title="View Extracted Transactions"
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-slate-600 hover:text-slate-900" />
                  </button>

                  <button
                    onClick={() => setStmtToDelete(stmt)}
                    title="Delete Statement"
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500 hover:text-rose-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Centered Delete Confirmation Modal */}
      {stmtToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Bank Statement</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <p className="text-slate-900 font-bold">{stmtToDelete.filename}</p>
              <p className="text-slate-500">
                Contains <span className="font-semibold text-slate-800">{stmtToDelete.transaction_count}</span> extracted transactions.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStmtToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Statement</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Statement Detail Modal */}
      {(selectedStatementDetail || isFetchingDetail) && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col border border-slate-200 shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedStatementDetail?.bank_name || 'Bank Statement Details'}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedStatementDetail?.filename}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStatementDetail(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {isFetchingDetail ? (
                <div className="py-20 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-orange-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-medium">Fetching statement transaction ledger...</p>
                </div>
              ) : selectedStatementDetail ? (
                <>
                  <TransactionTable
                    transactions={selectedStatementDetail.transactions}
                    statementId={selectedStatementDetail.id}
                    filename={selectedStatementDetail.filename}
                  />
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
