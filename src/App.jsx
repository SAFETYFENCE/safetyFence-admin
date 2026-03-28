import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import PrivacyPolicy from './pages/PrivacyPolicy';
 import AccountDeletion from './pages/AccountDeletion';
import { Loading } from './components/common';
import { queryClient } from './lib/queryClient';

// Admin-only Route Component
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading text="인증 확인 중..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 관리자가 아니면 보호자 대시보드로
  if (!user?.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Guardian-only Route Component
const GuardianRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading text="인증 확인 중..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 관리자면 관리자 페이지로
  if (user?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

// Public Route Component (redirect based on role)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading text="인증 확인 중..." />
      </div>
    );
  }

  if (isAuthenticated) {
    // 관리자면 admin, 보호자면 dashboard로
    return <Navigate to={user?.isAdmin ? "/admin" : "/dashboard"} replace />;
  }

  return children;
};

// Home Route - redirect based on role
const HomeRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading text="인증 확인 중..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 관리자면 admin, 보호자면 dashboard로
  return <Navigate to={user?.isAdmin ? "/admin" : "/dashboard"} replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />

            {/* Privacy Policy - Accessible to everyone */}
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />

            {/* Account Deletion - Accessible to everyone */}
            <Route path="/account-deletion" element={<AccountDeletion />} />

            {/* Guardian-only Routes */}
            <Route
              path="/dashboard"
              element={
                <GuardianRoute>
                  <Dashboard />
                </GuardianRoute>
              }
            />

            {/* Admin-only Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <Admin />
                </AdminRoute>
              }
            />

            {/* Default Route */}
            <Route path="/" element={<HomeRoute />} />

            {/* 404 Not Found */}
            <Route path="*" element={<HomeRoute />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
