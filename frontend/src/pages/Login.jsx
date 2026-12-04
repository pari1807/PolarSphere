import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sanitizeRedirectPath } from '../utils/authRedirect';
import { Globe2, AlertCircle, Shield } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slowNotice, setSlowNotice] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchNext = new URLSearchParams(location.search).get('next');
  const rawFrom = location.state?.from || searchNext || '';

  useEffect(() => {
    if (!loading) {
      setSlowNotice(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlowNotice(true), 3500);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    if (user) {
      const target = sanitizeRedirectPath(rawFrom, user);
      navigate(target, { replace: true });
    }
  }, [user, rawFrom, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(username, password);
      const target = sanitizeRedirectPath(rawFrom, data?.user);
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        'Invalid username or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full bg-[#0B1C2D] p-8 rounded-2xl border border-cyan-500/20 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-3 text-cyan-300">
            <Globe2 size={26} />
          </div>
          <h2 className="text-2xl font-bold text-white">Sign in to PolarSphere</h2>
          <p className="text-xs text-slate-400 mt-1">
            Access personalized research, communities, events & cryosphere telemetry
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
              placeholder="Username or email"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#168C91] hover:bg-[#14797E] text-white font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50 text-sm flex items-center justify-center gap-2"
          >
            <Shield size={16} />
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
          {slowNotice && (
            <p className="text-[11px] text-cyan-300/80 text-center font-mono">
              Waking cloud backend server (first request after idle can take 20–40s)...
            </p>
          )}
        </form>

        <div className="mt-6 text-center text-xs text-slate-400 space-y-2">
          <div>
            Don&apos;t have an account?{' '}
            <Link to="/register" state={{ from: rawFrom }} className="text-cyan-300 font-semibold hover:underline">
              Register here
            </Link>
          </div>
          <div>
            <Link to="/" className="text-slate-400 hover:text-slate-200 hover:underline no-underline">
              ← Return to Public Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
