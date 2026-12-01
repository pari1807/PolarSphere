import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  User, Bookmark, Calendar, Award, ChevronRight, Activity
} from 'lucide-react';
import api from '../api/client';

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me/')
      .then(res => {
        if (res.data.authenticated) {
          setProfile(res.data.user);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header Banner */}
      <div className="bg-[#102A43] rounded-2xl p-8 text-white mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-block px-2.5 py-1 rounded bg-[#168C91] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
            {profile?.role_display || 'Member'}
          </span>
          <h1 className="text-3xl font-bold">Welcome, {profile?.username || 'Researcher'}</h1>
          <p className="text-sm text-white/70 mt-1">
            {profile?.institution ? `${profile.institution} • ` : ''}
            {profile?.country || 'Earth System Observer'}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/profile"
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium border border-white/20 transition-colors"
          >
            Edit Profile
          </Link>
          <Link
            to="/research"
            className="px-4 py-2 bg-[#168C91] hover:bg-[#14797E] text-white rounded-lg text-sm font-medium transition-colors"
          >
            Explore Papers
          </Link>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm flex items-center gap-4">
          <div className="p-3 bg-[#B9E6F2]/30 text-[#168C91] rounded-lg">
            <Bookmark size={24} />
          </div>
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Saved Papers</div>
            <div className="text-2xl font-bold font-mono text-[#102A43]">{profile?.bookmarks_count ?? 0}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm flex items-center gap-4">
          <div className="p-3 bg-[#B9E6F2]/30 text-[#168C91] rounded-lg">
            <Calendar size={24} />
          </div>
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Registered Events</div>
            <div className="text-2xl font-bold font-mono text-[#102A43]">{profile?.registrations_count ?? 0}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm flex items-center gap-4">
          <div className="p-3 bg-[#B9E6F2]/30 text-[#168C91] rounded-lg">
            <Award size={24} />
          </div>
          <div>
            <div className="text-xs text-[#627D98] font-semibold uppercase">Quiz & Field Progress</div>
            <div className="text-2xl font-bold font-mono text-[#102A43]">Level 1</div>
          </div>
        </div>
      </div>

      {/* Main Sections */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#102A43] mb-4">Quick Navigation</h2>
          <div className="space-y-3">
            {[
              { title: 'Interactive Cryosphere Map', desc: 'Real-time telemetry and research station coordinates', to: '/observatory' },
              { title: 'Live Climate Intelligence', desc: 'Sea-ice extents, temperature anomalies, and CDS indices', to: '/climate' },
              { title: 'Community Scientific Inquiries', desc: 'Ask peer-reviewed questions directly to field researchers', to: '/community' },
            ].map((item, idx) => (
              <Link
                key={idx}
                to={item.to}
                className="block p-4 rounded-lg border border-[#D9E2EC] hover:border-[#168C91] hover:bg-slate-50 transition-colors group"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#102A43] text-sm group-hover:text-[#168C91]">{item.title}</span>
                  <ChevronRight size={16} className="text-[#627D98] group-hover:text-[#168C91]" />
                </div>
                <p className="text-xs text-[#627D98] mt-1">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#102A43] mb-4">Bio & Research Focus</h2>
          <p className="text-sm text-[#627D98] leading-relaxed mb-6">
            {profile?.bio || 'No personal bio added yet. Tell the PolarSphere community about your scientific specialization or interests.'}
          </p>
          <Link
            to="/profile"
            className="text-xs font-semibold text-[#168C91] hover:underline"
          >
            Update Profile & Interests →
          </Link>
        </div>
      </div>
    </div>
  );
}
