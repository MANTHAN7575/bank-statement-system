import React from 'react';
import { CategorySummary } from '../types';
import { CategoryBadge } from './CategoryBadge';
import { PieChart } from 'lucide-react';

interface CategoryBreakdownProps {
  categories: CategorySummary[];
}

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({ categories }) => {
  if (!categories || categories.length === 0) return null;

  const totalDebitAll = categories.reduce((sum, cat) => sum + cat.total_debit, 0);
  const sortedCategories = [...categories].sort((a, b) => b.total_debit - a.total_debit);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Spending & Category Breakdown</h3>
            <p className="text-xs text-slate-500">Categorized expenses distribution</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedCategories.map((cat) => {
          const percentage = totalDebitAll > 0 ? (cat.total_debit / totalDebitAll) * 100 : 0;

          return (
            <div
              key={cat.category}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <CategoryBadge category={cat.category} size="sm" />
                <span className="text-xs font-semibold text-slate-700">
                  {cat.count} txns
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-slate-900">
                  {formatCurrency(cat.total_debit)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {percentage.toFixed(1)}% of total
                </span>
              </div>

              {/* Progress Bar in Warm Orange */}
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(2, percentage))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
