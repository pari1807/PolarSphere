import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Check, Save } from 'lucide-react';
import api from '../api/client';

export default function Profile() {
  const { updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    institution: '',
    country: '',
    bio: '',
    newsletter_subscribed: false,
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/auth/me/')
      .then(res => {
        if (res.data.authenticated && res.data.user) {
          setFormData({
            institution: res.data.user.institution || '',
            country: res.data.user.country || '',
            bio: res.data.user.bio || '',
            newsletter_subscribed: !!res.data.user.newsletter_subscribed,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    try {
      await updateProfile(formData);
      setSaved(true);
    } catch {
      alert('Error updating profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="bg-[#0B1C2D] rounded-2xl border border-white/10 p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-cyan-500/15 text-cyan-400 rounded-lg">
            <User size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">User Settings</h1>
            <p className="text-xs text-slate-400">Manage your professional bio and subscriptions</p>
          </div>
        </div>

        {saved && (
          <div className="mb-6 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
            <Check size={16} /> Profile changes successfully saved.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
              Affiliated Research Institution
            </label>
            <input
              type="text"
              name="institution"
              value={formData.institution}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
              Country
            </label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
              Scientific Specialization / Bio
            </label>
            <textarea
              rows={4}
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="e.g. PhD Candidate in Glacial Dynamics and satellite altimetry..."
              className="w-full px-3 py-2 bg-[#07131F] border border-white/15 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="newsletter"
              name="newsletter_subscribed"
              checked={formData.newsletter_subscribed}
              onChange={handleChange}
            />
            <label htmlFor="newsletter" className="text-xs text-slate-300">
              Subscribe to monthly polar cryosphere digest and bulletin
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#168C91] hover:bg-[#14797E] text-white font-semibold rounded-lg text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Save size={16} /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
