import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Transaction } from '../types';
import { CategoryBadge } from './CategoryBadge';
import { Search, Filter, ArrowUpDown, Inbox } from 'lucide-react';
import { animateTableRows } from '../utils/animations';

interface TransactionTableProps {
  transactions: Transaction[];
  statementId: number;
  filename: string;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  statementId,
  filename,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'date' | 'debit' | 'credit' | 'balance'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const tbodyRef = useRef<HTMLTableSectionElement>(null);

  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set).sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        const matchesSearch =
          tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tx.date && tx.date.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (tx.category && tx.category.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCategory =
          selectedCategory === 'ALL' || tx.category === selectedCategory;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        let valA = a[sortField] ?? '';
        let valB = b[sortField] ?? '';

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortOrder === 'asc'
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }

        const numA = Number(valA);
        const numB = Number(valB);
        return sortOrder === 'asc' ? numA - numB : numB - numA;
      });
  }, [transactions, searchTerm, selectedCategory, sortField, sortOrder]);

  useEffect(() => {
    if (tbodyRef.current) {
      const rows = tbodyRef.current.querySelectorAll('tr');
      if (rows.length > 0) {
        animateTableRows(rows);
      }
    }
  }, [filteredTransactions.length, selectedCategory]);

  const toggleSort = (field: 'date' | 'debit' | 'credit' | 'balance') => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
      {/* Table Action Controls Header */}
      <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900">Extracted Transactions</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              {filteredTransactions.length} of {transactions.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Classified by rule matching & TF-IDF Naive Bayes fallback
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Live Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 text-xs text-slate-900 border border-slate-300 rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-orange-500 w-48 md:w-64"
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
              <option value="ALL">All Categories ({uniqueCategories.length})</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/80 text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200">
              <th
                onClick={() => toggleSort('date')}
                className="py-3.5 px-6 cursor-pointer hover:text-orange-600 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-6">Description</th>
              <th className="py-3.5 px-6">Category</th>
              <th
                onClick={() => toggleSort('debit')}
                className="py-3.5 px-6 text-right cursor-pointer hover:text-orange-600 transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Debit</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('credit')}
                className="py-3.5 px-6 text-right cursor-pointer hover:text-orange-600 transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Credit</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('balance')}
                className="py-3.5 px-6 text-right cursor-pointer hover:text-orange-600 transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Balance</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody ref={tbodyRef} className="divide-y divide-slate-200 text-xs">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center space-y-2">
                    <Inbox className="w-8 h-8 text-slate-400" />
                    <p className="font-semibold text-slate-700">No matching transactions found</p>
                    <p className="text-xs text-slate-500">Try adjusting search or category filter</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono text-slate-600 whitespace-nowrap font-medium">
                    {tx.date || 'N/A'}
                  </td>
                  <td className="py-3.5 px-6 font-semibold text-slate-900 max-w-xs md:max-w-md truncate">
                    {tx.description}
                  </td>
                  <td className="py-3.5 px-6 whitespace-nowrap">
                    <CategoryBadge category={tx.category || 'Others'} />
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
