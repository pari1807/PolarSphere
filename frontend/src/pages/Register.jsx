import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Globe, AlertCircle } from 'lucide-react';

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
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(formData);
      navigate('/dashboard');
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
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-[#D9E2EC] shadow-md">
        <div className="text-center mb-6">
          <Globe size={36} className="text-[#168C91] mx-auto mb-2" />
          <h2 className="text-2xl font-bold text-[#102A43]">Join PolarSphere</h2>
          <p className="text-sm text-[#627D98] mt-1">Create an account to join polar researchers worldwide</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#E12D39] flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Username</label>
            <input
              type="text"
              name="username"
              required
              value={formData.username}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Password (min 8 chars)</label>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Professional Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91] bg-white"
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
              <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Institution</label>
              <input
                type="text"
                name="institution"
                placeholder="e.g. BAS, NPI"
                value={formData.institution}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102A43] uppercase tracking-wider mb-1">Country</label>
              <input
                type="text"
                name="country"
                placeholder="e.g. Norway"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#D9E2EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168C91]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#168C91] hover:bg-[#14797E] text-white font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#627D98]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#168C91] font-semibold hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}
