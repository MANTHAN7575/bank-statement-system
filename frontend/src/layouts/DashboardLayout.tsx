import React from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  Landmark, 
  LayoutDashboard, 
  FileText, 
  ListFilter, 
  SlidersHorizontal, 
  DownloadCloud, 
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard / Upload', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Processed Statements', path: '/statements', icon: FileText },
  { name: 'Transaction Stream', path: '/transactions', icon: ListFilter },
  { name: 'Classifier Rules', path: '/rules', icon: SlidersHorizontal },
  { name: 'Export Vault', path: '/exports', icon: DownloadCloud },
];

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav = NAV_ITEMS.find((item) => item.path === location.pathname) || NAV_ITEMS[0];

  const getInitials = (name?: string, email?: string) => {
    if (name && name.trim().length > 0) {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return name.substring(0, 2).toUpperCase();
    }
    if (email) return email.substring(0, 2).toUpperCase();
    return 'AU';
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans selection:bg-orange-500 selection:text-white">
      {/* 1. Left Navigation Sidebar */}
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col justify-between shrink-0 sticky top-0 h-screen z-40">
        <div>
          {/* Top Logo Box */}
          <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight text-white">
                BankIQ
              </h1>
              <p className="text-[11px] text-orange-400 font-medium">Non-LLM Classifier Engine</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 group ${
                      isActive
                        ? 'bg-orange-500 text-white font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60 font-medium'
                    }`
                  }
                >
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Engine Badge */}
        <div className="p-4 border-t border-zinc-800 space-y-3">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-zinc-800/80 border border-zinc-700/60 text-zinc-300 text-xs font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316] animate-pulse" />
            <span>Engine: Active (TF-IDF + Rules)</span>
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800/60 hover:bg-rose-500/10 hover:text-rose-400 text-zinc-400 text-xs font-semibold border border-zinc-700/50 hover:border-rose-500/30 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* 2. Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 lg:px-8 py-4 flex items-center justify-between gap-4 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{currentNav.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Enterprise Bank Statement Processing Platform</p>
          </div>

          {/* Right Action Cluster: User Profile Avatar Pill Only */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                {getInitials(user?.full_name, user?.email)}
              </div>
              <div className="hidden md:block text-left pr-1">
                <p className="text-xs font-semibold text-slate-900 leading-none">
                  {user?.full_name || user?.email?.split('@')[0] || 'Manthan'}
                </p>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* 3. Central Content View */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
