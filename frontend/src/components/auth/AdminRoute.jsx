import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07131F] flex items-center justify-center text-white/80 font-mono text-sm">
        Verifying administrator clearance...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (!user.is_staff && !user.is_superuser) {
    return (
      <div className="min-h-screen bg-[#07131F] text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#0E2236] border border-red-500/30 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-xl font-bold mb-2">403 — Restricted Mission Control</h1>
          <p className="text-sm text-white/70 mb-6">
            Your account (<span className="font-mono text-white">{user.username}</span>) does not hold administrator clearance for the PolarSphere Control Center.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-sm font-semibold no-underline transition-colors"
          >
            <ArrowLeft size={16} /> Return to Public Portal
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
