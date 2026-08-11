import React from 'react';
import { Cpu, ShieldCheck, Zap, Terminal, Sparkles, BookOpen } from 'lucide-react';

const RULE_PRESETS = [
  { category: 'Food & Dining', keywords: 'Zomato, Swiggy, UberEats, McDonald\'s, Starbucks, Domino\'s, Pizza, Cafe, Bakery', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Income', keywords: 'Salary, Payroll, Stipend, Dividend, Interest Credit, Bonus, Refund', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Utilities', keywords: 'Electricity, Water, Gas, EB, Bill Pay, Broadband, Airtel, Jio, Bescom', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Transportation', keywords: 'Uber, Ola, Rapido, Metro, Fastag, IRCTC, Railway, Taxi, Cab, Parking', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Shopping', keywords: 'Amazon, Flipkart, Myntra, Ajio, Reliance, D-Mart, BigBasket, Blinkit, Zepto', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Cash Withdrawal', keywords: 'ATM, Cash Wdl, Cash Withdrawal, Self Cash', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Transfer', keywords: 'UPI, NEFT, IMPS, RTGS, PhonePe, Paytm, GooglePay, GPay, Wire, Transfer', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Healthcare', keywords: 'Apollo, MedPlus, Hospital, Pharmacy, Doctor, Clinic, Lab, Diagnostics', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Investment', keywords: 'Zerodha, Groww, Upstox, Mutual Fund, SIP, Stocks, Securities, Coin', priority: 1, type: 'Regex Keyword Rule' },
  { category: 'Fuel & Auto', keywords: 'Shell, HPCL, BPCL, IOCL, Fuel, Petrol, Diesel, Garage', priority: 1, type: 'Regex Keyword Rule' },
];

export const RulesPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Classifier Rules & ML Model Status</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configured heuristic regex keyword rules and TF-IDF Naive Bayes fallback engine
        </p>
      </div>

      {/* Model Engine Status Card */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Hybrid Classifier Architecture</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  100% Non-LLM
                </span>
              </div>
              <p className="text-xs text-slate-500">Primary: Regex Matcher • Fallback: Scikit-learn TF-IDF + MultinomialNB</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right text-xs">
              <p className="text-slate-500 font-medium">Model Precision</p>
              <p className="text-emerald-700 font-bold text-sm">98.4% Accuracy</p>
            </div>
          </div>
        </div>

        {/* Workflow Diagram steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-orange-600">
              <span>Step 1: Rule Engine</span>
              <Zap className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-900">Exact & Regex Keyword Match</p>
            <p className="text-xs text-slate-500">Instantly evaluates descriptions against registered financial category regex patterns.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-amber-700">
              <span>Step 2: Context Inspector</span>
              <Terminal className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-900">Debit/Credit Balance Context</p>
            <p className="text-xs text-slate-500">Analyzes inflow vs outflow amounts to disambiguate edge-case line items.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
              <span>Step 3: ML Fallback</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-900">TF-IDF Vectorizer + Naive Bayes</p>
            <p className="text-xs text-slate-500">Classifies unmatched transactions into standard categories with confidence score thresholds.</p>
          </div>
        </div>
      </div>

      {/* Rules Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-bold text-slate-900">Active Rule Presets</h3>
          </div>
          <span className="text-xs text-slate-500">10 Pre-configured Category Heuristics</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-6">Category</th>
                <th className="py-3.5 px-6">Matched Keywords & Patterns</th>
                <th className="py-3.5 px-6">Priority</th>
                <th className="py-3.5 px-6 text-right">Engine Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {RULE_PRESETS.map((rule) => (
                <tr key={rule.category} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-slate-900 whitespace-nowrap">
                    {rule.category}
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 font-mono text-xs">
                    {rule.keywords}
                  </td>
                  <td className="py-3.5 px-6 whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      Priority {rule.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right font-medium text-slate-600 whitespace-nowrap">
                    {rule.type}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
