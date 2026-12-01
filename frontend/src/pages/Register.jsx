import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sanitizeRedirectPath } from '../utils/authRedirect';
import { Globe2, AlertCircle } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'public',
    institution: '',
    country: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchNext = new URLSearchParams(location.search).get('next');
  const rawFrom = location.state?.from || searchNext || '';

  useEffect(() => {
    if (user) {
      navigate(sanitizeRedirectPath(rawFrom, user), { replace: true });
    }
  }, [user, rawFrom, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await register(formData);
      navigate(sanitizeRedirectPath(rawFrom, res?.user), { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        const firstKey = Object.keys(data)[0];
        setError(`${firstKey}: ${data[firstKey]}`);
      } else {
        setError('Registration failed. Please check your information.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full bg-[#0B1C2D] p-8 rounded-2xl border border-cyan-500/20 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-3 text-cyan-300">
            <Globe2 size={26} />
          </div>
          <h2 className="text-2xl font-bold text-white">Join PolarSphere</h2>
          <p className="text-xs text-slate-400 mt-1">Create an account to collaborate with polar researchers worldwide</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">Username</label>
            <input
              type="text"
              name="username"
              required
              value={formData.username}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">Password (min 8 chars)</label>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">Professional Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
            >
              <option value="researcher">Polar Researcher / Scientist</option>
              <option value="student">University Student</option>
              <option value="educator">Academic Educator</option>
              <option value="policymaker">Climate Analyst / Policymaker</option>
              <option value="public">General Public / Curious Explorer</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">Institution</label>
              <input
                type="text"
                name="institution"
                placeholder="e.g. BAS, NPI"
                value={formData.institution}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">Country</label>
              <input
                type="text"
                name="country"
                placeholder="e.g. Norway"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#168C91] hover:bg-[#14797E] text-white font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50 text-sm"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400 space-y-2">
          <div>
            Already have an account?{' '}
            <Link to="/login" state={{ from: rawFrom }} className="text-cyan-300 font-semibold hover:underline">
              Sign in here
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
