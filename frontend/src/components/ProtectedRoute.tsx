import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, Landmark } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-orange-500 shadow-md mb-4 animate-bounce">
          <Landmark className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2 text-slate-700 font-semibold text-xs">
          <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
          <span>Verifying Security Token & Session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Preserve requested URL for redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
