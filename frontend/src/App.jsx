import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import TrainerDashboard from './pages/TrainerDashboard';
import MemberDashboard from './pages/MemberDashboard';
import Members from './pages/Members';
import Trainers from './pages/Trainers';
import Memberships from './pages/Memberships';
import Payments from './pages/Payments';
import Bookings from './pages/Bookings';
import Equipment from './pages/Equipment';
import Attendance from './pages/Attendance';

// Helper component to handle root path navigation
const RootRedirect = () => {
  const { user } = useAuth();
  
  // If user is logged in, redirect to their role-based dashboard
  if (user) {
    switch (user.role) {
      case 'admin':
        return <Navigate to="/admin-dashboard" replace />;
      case 'trainer':
        return <Navigate to="/trainer-dashboard" replace />;
      case 'member':
        return <Navigate to="/member-dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // If user is not logged in, show HomePage with public content and CTAs
  return <HomePage />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Root path - Home or redirect to dashboard */}
            <Route path="/" element={<RootRedirect />} />

            {/* Public Routes */}
            <Route path="/home" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Dashboard Routes */}
            {/* Admin Dashboard */}
            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />

            {/* Trainer Dashboard */}
            <Route 
              path="/trainer-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <DashboardLayout>
                    <TrainerDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />

            {/* Member Dashboard */}
            <Route 
              path="/member-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['member']}>
                  <DashboardLayout>
                    <MemberDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />

            {/* Admin only routes */}
            <Route 
              path="/trainers" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <Trainers />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/memberships" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <Memberships />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/equipment" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <Equipment />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />

            {/* Shared routes */}
            <Route 
              path="/members" 
              element={
                <ProtectedRoute allowedRoles={['admin', 'trainer']}>
                  <DashboardLayout>
                    <Members />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/attendance" 
              element={
                <ProtectedRoute allowedRoles={['admin', 'trainer']}>
                  <DashboardLayout>
                    <Attendance />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/payments" 
              element={
                <ProtectedRoute allowedRoles={['admin', 'member']}>
                  <DashboardLayout>
                    <Payments />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/bookings" 
              element={
                <ProtectedRoute allowedRoles={['admin', 'trainer', 'member']}>
                  <DashboardLayout>
                    <Bookings />
                  </DashboardLayout>
                </ProtectedRoute>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
