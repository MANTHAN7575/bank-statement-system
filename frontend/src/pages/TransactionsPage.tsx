import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Statement } from '../types';
import { api } from '../api/client';
import { CategoryBadge } from '../components/CategoryBadge';
import { Search, Filter, Edit2, Check, X, Loader2, Inbox } from 'lucide-react';

const CATEGORY_OPTIONS = [
  'Food & Dining',
  'Income',
  'Utilities',
  'Transportation',
  'Shopping',
  'Cash Withdrawal',
  'Transfer',
  'Healthcare',
  'Investment',
  'Fuel & Auto',
  'Housing & Rent',
  'Subscriptions & Entertainment',
  'Loans & Insurance',
  'Others',
];

export const TransactionsPage: React.FC = () => {
  const [statements, setStatements] = useState<Statement[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editingTxId, setEditingTxId] = useState<number | null>(null);
  const [editingCategory, setEditingCategory] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const stmts = await api.getStatements();
        setStatements(stmts);

        const txList: Transaction[] = [];
        for (const s of stmts) {
          const detail = await api.getStatementDetail(s.id);
          if (detail && detail.transactions) {
            txList.push(...detail.transactions);
          }
        }
        setAllTransactions(txList);
      } catch (err) {
        console.error('Failed to load transaction stream:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((tx) => {
      const matchesSearch =
        tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tx.date && tx.date.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (tx.category && tx.category.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'ALL' || tx.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [allTransactions, searchTerm, selectedCategory]);

  const handleReclassify = async (txId: number) => {
    if (!editingCategory) return;
    setIsUpdating(true);
    try {
      const updatedTx = await api.reclassifyTransaction(txId, editingCategory);
      setAllTransactions((prev) =>
        prev.map((t) => (t.id === txId ? { ...t, category: updatedTx.category } : t))
      );
      setEditingTxId(null);
    } catch (err) {
      console.error('Failed to reclassify transaction:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatAmount = (val: number) => {
    if (!val || val === 0) return '-';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Global Transaction Stream</h1>
        <p className="text-xs text-slate-500 mt-1">
          Unified ledger of all extracted transactions across your statements with live re-classification capability
        </p>
      </div>

      {/* Action Bar Filters */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Live Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search description, date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 text-xs text-slate-900 border border-slate-300 rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-orange-500 w-64 md:w-80"
            />
          </div>

          {/* Category Dropdown */}
          <div className="relative flex items-center">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 text-xs text-slate-900 border border-slate-300 rounded-xl pl-8 pr-8 py-2 focus:outline-none focus:border-orange-500 cursor-pointer appearance-none"
            >
              <option value="ALL">All Categories</option>
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          Showing <span className="font-bold text-slate-900">{filteredTransactions.length}</span> of {allTransactions.length} items
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-6">Date</th>
                <th className="py-3.5 px-6">Description</th>
                <th className="py-3.5 px-6">Category</th>
                <th className="py-3.5 px-6 text-right">Debit</th>
                <th className="py-3.5 px-6 text-right">Credit</th>
                <th className="py-3.5 px-6 text-right">Balance</th>
                <th className="py-3.5 px-6 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-600 mx-auto mb-2" />
                    <span>Loading transaction ledger...</span>
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    <Inbox className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <span>No transactions match the selected filters</span>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-slate-600 font-medium whitespace-nowrap">
                      {tx.date || 'N/A'}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-900 max-w-xs md:max-w-md truncate">
                      {tx.description}
                    </td>

                    {/* Category Cell with inline re-classification edit */}
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      {editingTxId === tx.id ? (
                        <div className="flex items-center gap-1.5">
                          <select
                            value={editingCategory}
                            onChange={(e) => setEditingCategory(e.target.value)}
                            className="bg-white text-xs text-slate-900 border border-orange-500 rounded-lg px-2 py-1 focus:outline-none"
                          >
                            {CATEGORY_OPTIONS.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => handleReclassify(tx.id)}
                            disabled={isUpdating}
                            className="p-1 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingTxId(null)}
                            className="p-1 rounded bg-rose-100 text-rose-800 hover:bg-rose-200"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <CategoryBadge category={tx.category || 'Others'} />
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-6 text-right font-mono font-bold text-rose-600 whitespace-nowrap">
                      {formatAmount(tx.debit)}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                      {formatAmount(tx.credit)}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {formatAmount(tx.balance)}
                    </td>

                    {/* Edit Re-classify Action Button */}
                    <td className="py-3.5 px-6 text-center whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditingTxId(tx.id);
                          setEditingCategory(tx.category || 'Others');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-500 hover:text-white text-slate-700 transition-colors text-xs font-semibold cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Reclassify</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
