import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/AdminDashboard';

function ProtectedRoute({ children, requireAdmin }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="loading-spinner" style={{ width: 40, height: 40, margin: '0 auto 1rem' }} />
        <p className="text-muted">Loading CivicLens...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && !['admin', 'zoneadmin', 'cityhead'].includes(user.role)) return <Navigate to="/citizen" replace />;
  if (!requireAdmin && ['admin', 'zoneadmin', 'cityhead'].includes(user.role)) return <Navigate to="/admin" replace />;
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to={['admin','zoneadmin','cityhead'].includes(user?.role) ? '/admin' : '/citizen'} replace /> : <Login />} />
      <Route path="/citizen" element={<ProtectedRoute requireAdmin={false}><CitizenDashboard /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to={user ? (['admin','zoneadmin','cityhead'].includes(user?.role) ? '/admin' : '/citizen') : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              backdropFilter: 'blur(20px)',
              fontSize: '0.9rem',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
