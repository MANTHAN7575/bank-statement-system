import React, { useEffect, useRef } from 'react';
import { 
  Building2, 
  User, 
  CreditCard, 
  TrendingDown, 
  TrendingUp, 
  Wallet, 
  FileCheck,
  Cpu,
  ScanLine
} from 'lucide-react';
import { StatementDetailResponse } from '../types';
import { animateMetricsCards } from '../utils/animations';

interface StatementSummaryProps {
  statement: StatementDetailResponse;
}

export const StatementSummary: React.FC<StatementSummaryProps> = ({ statement }) => {
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cardsRef.current) {
      const cards = cardsRef.current.querySelectorAll('.metric-card');
      animateMetricsCards(cards);
    }
  }, [statement.id]);

  const summary = statement.summary;
  const totalDebit = summary?.total_debit ?? 0;
  const totalCredit = summary?.total_credit ?? 0;
  const netFlow = summary?.net_flow ?? (totalCredit - totalDebit);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{statement.bank_name || 'Bank Statement'}</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                {statement.pdf_type === 'scanned' ? (
                  <>
                    <ScanLine className="w-3 h-3 text-amber-700" />
                    OCR Extracted
                  </>
                ) : (
                  <>
                    <FileCheck className="w-3 h-3 text-emerald-700" />
                    Direct Text PDF
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              File: <span className="text-slate-800 font-mono font-semibold">{statement.filename}</span> • Processed on {new Date(statement.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Account Details Pills */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <User className="w-4 h-4 text-slate-600" />
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Account Holder</p>
              <p className="font-bold text-slate-900">{statement.account_holder || 'N/A'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <CreditCard className="w-4 h-4 text-slate-600" />
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Account Number</p>
              <p className="font-bold text-slate-900 font-mono">{statement.account_number || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pure White KPI Metric Cards Grid */}
      <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Outflow Card (Red Debits) */}
        <div className="metric-card bg-white border border-slate-200 shadow-sm rounded-xl p-5 transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Outflow (Debits)</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-rose-600 tracking-tight">
              {formatCurrency(totalDebit)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {summary?.total_transactions ?? statement.transactions.length} total transactions
            </p>
          </div>
        </div>

        {/* Total Inflow Card (Green Credits) */}
        <div className="metric-card bg-white border border-slate-200 shadow-sm rounded-xl p-5 transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Inflow (Credits)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-emerald-600 tracking-tight">
              {formatCurrency(totalCredit)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Income & Transfers In</p>
          </div>
        </div>

        {/* Net Flow Card (Warm Orange Net Balance) */}
        <div className="metric-card bg-white border border-slate-200 shadow-sm rounded-xl p-5 transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Net Balance</span>
            <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-orange-600 tracking-tight">
              {netFlow >= 0 ? '+' : ''}{formatCurrency(netFlow)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {netFlow >= 0 ? 'Positive Net Balance' : 'Negative Net Balance'}
            </p>
          </div>
        </div>

        {/* Total Classified Count Card */}
        <div className="metric-card bg-white border border-slate-200 shadow-sm rounded-xl p-5 transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Classified Transactions</span>
            <div className="w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-900">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {statement.transactions.length}
            </h3>
            <p className="text-xs text-orange-600 font-semibold mt-1 flex items-center gap-1">
              <span>100% Non-LLM Categorized</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
