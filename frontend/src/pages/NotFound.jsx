import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Network } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const home = user?.role === 'superadmin' ? '/admin/dashboard' : user ? '/dashboard' : '/login';

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center px-4">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-2xl mb-6">
          <Network size={32} className="text-primary-600" />
        </div>
        <h1 className="text-7xl font-black text-slate-200 mb-2">404</h1>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Page not found</h2>
        <p className="text-slate-500 mb-8 max-w-sm">The page you're looking for doesn't exist or you don't have permission to view it.</p>
        <button
          onClick={() => navigate(home)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
