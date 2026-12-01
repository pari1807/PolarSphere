import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Globe2, Shield, AlertCircle, ArrowLeft } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && (user.is_staff || user.is_superuser)) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(username, password);
      if (res.user?.is_staff || res.user?.is_superuser) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError('Access denied. This account does not have administrator privileges.');
      }
    } catch (err) {
      setError(err.response?.data?.non_field_errors?.[0] || err.response?.data?.detail || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07131F] text-white flex items-center justify-center px-6 py-12">
      <div className="max-w-md w-full bg-[#0E2236] border border-cyan-500/25 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-3 text-cyan-300">
            <Globe2 size={26} />
          </div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">Restricted Access</span>
          <h1 className="text-2xl font-bold mt-1">Mission Control Sign In</h1>
          <p className="text-xs text-slate-400 mt-1">Authenticate with your Django administrator account</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase mb-1.5">Administrator ID</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username or email"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07131F] border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07131F] border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Shield size={16} />
            {submitting ? 'Verifying Clearance...' : 'Enter Mission Control'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 no-underline">
            <ArrowLeft size={14} /> Back to Public PolarSphere Website
          </Link>
        </div>
      </div>
    </div>
  );
}
