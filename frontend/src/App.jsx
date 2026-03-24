import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import CreateTest from './pages/admin/CreateTest';
import AdminTestView from './pages/admin/AdminTestView';
import AdminTests from './pages/admin/AdminTests';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import StudentDashboard from './pages/student/StudentDashboard';
import ExamEnvironment from './pages/student/ExamEnvironment';

const ProtectedRoute = ({ children, roleRequired }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roleRequired && user.role !== roleRequired) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user && user.role ? `/${user.role}/dashboard` : "/login"} replace />} />
      <Route path="/login" element={<Login />} />
      
      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roleRequired="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/create-test" element={<ProtectedRoute roleRequired="admin"><CreateTest /></ProtectedRoute>} />
      <Route path="/admin/test/:id" element={<ProtectedRoute roleRequired="admin"><AdminTestView /></ProtectedRoute>} />
      <Route path="/admin/tests" element={<ProtectedRoute roleRequired="admin"><AdminTests /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute roleRequired="admin"><AdminAnalytics /></ProtectedRoute>} />
      
      {/* Student Routes */}
      <Route path="/student/dashboard" element={<ProtectedRoute roleRequired="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/test/:id" element={<ProtectedRoute roleRequired="student"><ExamEnvironment /></ProtectedRoute>} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
