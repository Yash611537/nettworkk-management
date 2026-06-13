import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoadingSpinner from './components/common/LoadingSpinner';

// Auth pages
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';

// Employee pages
import EmployeeDashboard from './pages/employee/Dashboard';
import EmployeeTasks from './pages/employee/Tasks';
import EmployeeLeaves from './pages/employee/Leaves';
import EmployeeProfile from './pages/employee/Profile';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminEmployees from './pages/admin/Employees';
import AdminEmployeeProfile from './pages/admin/EmployeeProfile';
import AdminTasks from './pages/admin/Tasks';
import AdminLeaves from './pages/admin/Leaves';
import AdminReports from './pages/admin/Reports';

import NotFound from './pages/NotFound';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to={user?.role === 'superadmin' ? '/admin/dashboard' : '/dashboard'} replace />;
  }
  return children;
};

const RootRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'superadmin' ? '/admin/dashboard' : '/dashboard'} replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />
    <Route path="/login" element={<Login />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />

    {/* Employee Routes */}
    <Route path="/dashboard" element={<ProtectedRoute roles={['employee']}><EmployeeDashboard /></ProtectedRoute>} />
    <Route path="/tasks" element={<ProtectedRoute roles={['employee']}><EmployeeTasks /></ProtectedRoute>} />
    <Route path="/leaves" element={<ProtectedRoute roles={['employee']}><EmployeeLeaves /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute roles={['employee']}><EmployeeProfile /></ProtectedRoute>} />

    {/* Admin Routes */}
    <Route path="/admin/dashboard" element={<ProtectedRoute roles={['superadmin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/employees" element={<ProtectedRoute roles={['superadmin']}><AdminEmployees /></ProtectedRoute>} />
    <Route path="/admin/employees/:id" element={<ProtectedRoute roles={['superadmin']}><AdminEmployeeProfile /></ProtectedRoute>} />
    <Route path="/admin/tasks" element={<ProtectedRoute roles={['superadmin']}><AdminTasks /></ProtectedRoute>} />
    <Route path="/admin/leaves" element={<ProtectedRoute roles={['superadmin']}><AdminLeaves /></ProtectedRoute>} />
    <Route path="/admin/reports" element={<ProtectedRoute roles={['superadmin']}><AdminReports /></ProtectedRoute>} />

    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { background: '#1e293b', color: '#f8fafc', fontSize: '14px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#f8fafc' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#f8fafc' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
