import React from 'react';
import { 
  Utensils, 
  TrendingUp, 
  Zap, 
  Car, 
  ShoppingBag, 
  Banknote, 
  ArrowRightLeft, 
  HeartPulse, 
  LineChart, 
  Fuel, 
  Home, 
  Tv, 
  ShieldAlert, 
  Tag 
} from 'lucide-react';

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md';
}

interface CategoryConfig {
  bg: string;
  text: string;
  border: string;
  icon: React.ReactNode;
}

const CATEGORY_MAP: Record<string, CategoryConfig> = {
  'Food & Dining': {
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-200',
    icon: <Utensils className="w-3 h-3 text-orange-600" />,
  },
  'Income': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    icon: <TrendingUp className="w-3 h-3 text-emerald-600" />,
  },
  'Utilities': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: <Zap className="w-3 h-3 text-amber-600" />,
  },
  'Transportation': {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    icon: <Car className="w-3 h-3 text-sky-600" />,
  },
  'Shopping': {
    bg: 'bg-pink-50',
    text: 'text-pink-800',
    border: 'border-pink-200',
    icon: <ShoppingBag className="w-3 h-3 text-pink-600" />,
  },
  'Cash Withdrawal': {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    icon: <Banknote className="w-3 h-3 text-rose-600" />,
  },
  'Transfer': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200',
    icon: <ArrowRightLeft className="w-3 h-3 text-indigo-600" />,
  },
  'Healthcare': {
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-200',
    icon: <HeartPulse className="w-3 h-3 text-red-600" />,
  },
  'Investment': {
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
    icon: <LineChart className="w-3 h-3 text-teal-600" />,
  },
  'Fuel & Auto': {
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    icon: <Fuel className="w-3 h-3 text-yellow-600" />,
  },
  'Housing & Rent': {
    bg: 'bg-purple-50',
    text: 'text-purple-800',
    border: 'border-purple-200',
    icon: <Home className="w-3 h-3 text-purple-600" />,
  },
  'Subscriptions & Entertainment': {
    bg: 'bg-violet-50',
    text: 'text-violet-800',
    border: 'border-violet-200',
    icon: <Tv className="w-3 h-3 text-violet-600" />,
  },
  'Loans & Insurance': {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    icon: <ShieldAlert className="w-3 h-3 text-blue-600" />,
  },
};

const DEFAULT_CONFIG: CategoryConfig = {
  bg: 'bg-slate-100',
  text: 'text-slate-800',
  border: 'border-slate-300',
  icon: <Tag className="w-3 h-3 text-slate-600" />,
};

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category, size = 'sm' }) => {
  const config = CATEGORY_MAP[category] || DEFAULT_CONFIG;
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border ${config.bg} ${config.text} ${config.border} ${padding}`}
    >
      {config.icon}
      <span>{category}</span>
    </span>
  );
};
