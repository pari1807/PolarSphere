import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Globe, Lock, Mail, AlertCircle } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-[#D9E2EC] shadow-md">
        <div className="text-center mb-8">
          <Globe size={36} className="text-[#168C91] mx-auto mb-2" />
          <h2 className="text-2xl font-bold text-[#102A43]">Sign in to PolarSphere</h2>
          <p className="text-sm text-[#627D98] mt-1">Access personalized research, saved stations & datasets</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#E12D39] flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
              placeholder="e.g. sarah_wilson"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#168C91] hover:bg-[#14797E] text-white font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#627D98]">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#168C91] font-semibold hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
