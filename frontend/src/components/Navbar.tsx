import React from 'react';
import { Landmark, ShieldCheck, Cpu, RefreshCw, FileText } from 'lucide-react';
import { Statement } from '../types';

interface NavbarProps {
  statements: Statement[];
  activeStatementId: number | null;
  onSelectStatement: (id: number) => void;
  onNewUpload: () => void;
  isBackendConnected: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  statements,
  activeStatementId,
  onSelectStatement,
  onNewUpload,
  isBackendConnected,
}) => {
  return (
    <header className="sticky top-0 z-50 glass-card border-b border-slate-800/80 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={onNewUpload}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-[#0b0f19] rounded-[10px] flex items-center justify-center">
              <Landmark className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                BankIQ
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Backend
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Statement Classifier Engine</p>
          </div>
        </div>

        {/* Center: Non-LLM Engine Status & Active File */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <Cpu className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
            <span>Non-LLM Rule + TF-IDF Hybrid Engine</span>
            <ShieldCheck className="w-3.5 h-3.5 ml-1 text-emerald-400" />
          </div>

          {statements.length > 0 && (
            <div className="relative">
              <select
                value={activeStatementId || ''}
                onChange={(e) => onSelectStatement(Number(e.target.value))}
                className="bg-slate-800/80 text-xs text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 pr-8 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {statements.map((stmt) => (
                  <option key={stmt.id} value={stmt.id} className="bg-slate-900 text-slate-200">
                    {stmt.filename} ({stmt.bank_name || 'Bank'})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Right Action: Backend Connection & Upload Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800/50 border border-slate-700/50">
            <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-500 animate-ping'}`} />
            <span className="text-slate-300 hidden sm:inline">
              {isBackendConnected ? 'API Online' : 'Connecting...'}
            </span>
          </div>

          <button
            onClick={onNewUpload}
            className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white shadow-md shadow-indigo-600/20 transition-all duration-200 active:scale-95"
          >
            <FileText className="w-4 h-4" />
            <span>Upload Statement</span>
          </button>
        </div>
      </div>
    </header>
  );
};
