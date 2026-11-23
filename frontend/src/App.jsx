import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { NewPrediction } from './pages/NewPrediction';
import { PredictionResult } from './pages/PredictionResult';
import { MyReports } from './pages/MyReports';
import { HealthTrends } from './pages/HealthTrends';
import { AIAssistant } from './pages/AIAssistant';
import { LiverEducation } from './pages/LiverEducation';
import { ProfileSettings } from './pages/ProfileSettings';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />

      {/* Authenticated Dashboard Pages wrapped in AppLayout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/prediction" element={<NewPrediction />} />
        <Route path="/reports" element={<MyReports />} />
        <Route path="/reports/:id" element={<PredictionResult />} />
        <Route path="/trends" element={<HealthTrends />} />
        <Route path="/assistant" element={<AIAssistant />} />
        <Route path="/education" element={<LiverEducation />} />
        <Route path="/profile" element={<ProfileSettings />} />
        <Route path="/settings" element={<ProfileSettings />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
