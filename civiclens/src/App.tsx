import * as React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { CitizenDashboard } from './pages/CitizenDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { WorkforceManagement } from './pages/WorkforceManagement';
import { ReportIssue } from './pages/ReportIssue';
import { IssueDetails } from './pages/IssueDetails';
import { Profile } from './pages/Profile';
import { Dispatch } from './pages/Dispatch';
import { Assets } from './pages/Assets';
import { Analytics } from './pages/Analytics';
import { Archive } from './pages/Archive';
import { Directory } from './pages/Directory';
import { Support } from './pages/Support';
import { Petitions } from './pages/Petitions';
import { CreatePetition } from './pages/CreatePetition';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from 'react-hot-toast';

import { MyReports } from './pages/MyReports';

function ProtectedRoute({ children, requireAdmin }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, loading, isAdmin } = useAuth();
  
  if (loading) return <div className="flex h-screen items-center justify-center text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/dashboard" replace />;
  if (requireAdmin === false && isAdmin) return <Navigate to="/admin" replace />;
  
  return <>{children}</>;
}

function AppContent() {
  const location = useLocation();
  const { user } = useAuth();
  const isLandingPage = location.pathname === '/';
  const isLoginPage = location.pathname === '/login' || location.pathname === '/register';
  const hideNavbar = isLandingPage || isLoginPage;

  return (
    <div className="min-h-screen bg-slate-50">
      {!hideNavbar && <Navbar />}
      <main className={!hideNavbar ? "md:pl-64 pt-16 md:pt-0" : ""}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><CitizenDashboard /></ProtectedRoute>} />
          <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/dashboard" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute requireAdmin><Analytics /></ProtectedRoute>} />
          <Route path="/admin/workforce" element={<ProtectedRoute requireAdmin><WorkforceManagement /></ProtectedRoute>} />
          <Route path="/admin/dispatch" element={<ProtectedRoute requireAdmin><Dispatch /></ProtectedRoute>} />
          <Route path="/admin/assets" element={<ProtectedRoute requireAdmin><Assets /></ProtectedRoute>} />
          <Route path="/admin/archive" element={<ProtectedRoute requireAdmin><Archive /></ProtectedRoute>} />
          <Route path="/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
          <Route path="/issue/:id" element={<ProtectedRoute><IssueDetails /></ProtectedRoute>} />
          <Route path="/issues/:id" element={<ProtectedRoute><IssueDetails /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/directory" element={<ProtectedRoute><Directory /></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
          <Route path="/petitions" element={<ProtectedRoute><Petitions /></ProtectedRoute>} />
          <Route path="/petitions/create" element={<ProtectedRoute><CreatePetition /></ProtectedRoute>} />
          <Route path="/petitions/:id" element={<ProtectedRoute><Petitions /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
