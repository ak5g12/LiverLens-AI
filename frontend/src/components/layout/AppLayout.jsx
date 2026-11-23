import React from 'react';
import { Outlet, Navigate, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, Plus, Bot, FileText, Bell } from 'lucide-react';

export const AppLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-600">Loading LiverLens Portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 transition-all duration-300">
        {/* Top Disclaimer Advisory Bar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
          <div className="flex items-center space-x-2 text-teal-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-semibold text-slate-700">LiverLens AI Screening System Active</span>
            <span className="hidden sm:inline text-slate-400">•</span>
            <span className="hidden sm:inline text-slate-500">ML Model: Random Forest (UCI ILPD 2012)</span>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              to="/prediction"
              className="inline-flex items-center space-x-1 text-teal-600 hover:text-teal-700 font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Test</span>
            </Link>
            <Link
              to="/assistant"
              className="inline-flex items-center space-x-1 text-slate-600 hover:text-teal-600 font-medium"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI Assistant</span>
            </Link>
          </div>
        </div>

        {/* Page Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
