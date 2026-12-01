import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Bookmark, Calendar, Users, ChevronRight, BookOpen, Bell, ShieldCheck, ArrowRight
} from 'lucide-react';
import api from '../api/client';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api.get('/auth/dashboard/')
      .then(res => setDash(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  const profile = dash?.user || user;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#0B1C2D] border border-cyan-500/20 rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div>
          <span className="inline-block px-2.5 py-1 rounded bg-[#168C91] text-white text-xs font-mono font-semibold uppercase tracking-wider mb-2">
            {profile?.role_display || 'Member'}
          </span>
          <h1 className="text-3xl font-bold text-white">Welcome, {profile?.username || 'Researcher'}</h1>
          <p className="text-sm text-slate-400 mt-1">
            {profile?.institution ? `${profile.institution} · ` : ''}
            {profile?.country || 'Earth System Observer'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {(profile?.is_staff || profile?.is_superuser) && (
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30 rounded-lg text-sm font-semibold no-underline"
            >
              <ShieldCheck size={16} /> Open Admin Control Center
            </Link>
          )}
          <Link
            to="/profile"
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium border border-white/15 no-underline transition-colors"
          >
            Edit Profile
          </Link>
          <Link
            to="/research"
            className="px-4 py-2 bg-[#168C91] hover:bg-[#14797E] text-white rounded-lg text-sm font-semibold no-underline transition-colors"
          >
            Explore Papers
          </Link>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0B1C2D] p-6 rounded-xl border border-white/10 flex items-center gap-4">
          <div className="p-3 bg-cyan-500/15 text-cyan-400 rounded-lg">
            <Bookmark size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase">Saved Papers</div>
            <div className="text-2xl font-bold font-mono text-white">{profile?.bookmarks_count ?? 0}</div>
          </div>
        </div>

        <div className="bg-[#0B1C2D] p-6 rounded-xl border border-white/10 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/15 text-emerald-400 rounded-lg">
            <Calendar size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase">Registered Events</div>
            <div className="text-2xl font-bold font-mono text-white">{profile?.registrations_count ?? 0}</div>
          </div>
        </div>

        <div className="bg-[#0B1C2D] p-6 rounded-xl border border-white/10 flex items-center gap-4">
          <div className="p-3 bg-sky-500/15 text-sky-400 rounded-lg">
            <Users size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase">Communities Joined</div>
            <div className="text-2xl font-bold font-mono text-white">{dash?.memberships?.length ?? 0}</div>
          </div>
        </div>
      </div>

      {/* Live Admin-Synced Feeds + User Activity */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Latest Published Events */}
        <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar size={18} className="text-cyan-400" /> Latest Scientific Events
            </h2>
            <Link to="/events" className="text-xs text-cyan-300 hover:underline no-underline flex items-center gap-1">
              All Events <ArrowRight size={13} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {loading ? (
              <p className="text-xs text-slate-400">Loading events...</p>
            ) : (dash?.latest_events || []).length === 0 ? (
              <p className="text-xs text-slate-400">No upcoming events published.</p>
            ) : dash.latest_events.map(ev => (
              <Link
                key={ev.id}
                to={`/events/${ev.id}`}
                className="block p-3.5 rounded-lg bg-[#07131F] border border-white/5 hover:border-cyan-400/40 no-underline transition-colors"
              >
                <div className="flex justify-between items-center gap-2">
                  <span className="font-semibold text-sm text-white">{ev.title}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 uppercase">
                    {ev.status === 'cancelled' ? 'Cancelled' : ev.type_display}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  {new Date(ev.start_time).toLocaleString()} · {ev.venue}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Latest Communities */}
        <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users size={18} className="text-emerald-400" /> Active Polar Communities
            </h2>
            <Link to="/community" className="text-xs text-cyan-300 hover:underline no-underline flex items-center gap-1">
              Browse Communities <ArrowRight size={13} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {loading ? (
              <p className="text-xs text-slate-400">Loading communities...</p>
            ) : (dash?.latest_communities || []).length === 0 ? (
              <p className="text-xs text-slate-400">No communities published yet.</p>
            ) : dash.latest_communities.map(c => (
              <Link
                key={c.id}
                to="/community"
                className="flex justify-between items-center p-3.5 rounded-lg bg-[#07131F] border border-white/5 hover:border-cyan-400/40 no-underline transition-colors"
              >
                <div>
                  <div className="font-semibold text-sm text-white">{c.name}</div>
                  <div className="text-xs text-slate-400">{c.category}</div>
                </div>
                <span className="font-mono text-xs text-emerald-300">{c.members_count} members</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Latest Research Papers */}
        <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BookOpen size={18} className="text-sky-400" /> Recently Published Research
            </h2>
            <Link to="/research" className="text-xs text-cyan-300 hover:underline no-underline flex items-center gap-1">
              Knowledge Hub <ArrowRight size={13} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {(dash?.latest_papers || []).map(p => (
              <Link
                key={p.id}
                to={`/research/${p.id}`}
                className="flex justify-between items-center p-3.5 rounded-lg bg-[#07131F] border border-white/5 hover:border-cyan-400/40 no-underline transition-colors"
              >
                <span className="font-semibold text-sm text-white truncate pr-4">{p.title}</span>
                <span className="font-mono text-xs text-cyan-300 shrink-0">{p.year}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Latest Announcements / Quick Nav */}
        <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Bell size={18} className="text-amber-400" /> Scientific Bulletins & Navigation
            </h2>
          </div>
          {(dash?.latest_news || []).length > 0 && (
            <div className="space-y-2 mb-4">
              {dash.latest_news.map(n => (
                <div key={n.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 text-xs">
                  <div className="font-semibold text-white">{n.title}</div>
                  <p className="text-slate-400 mt-0.5 line-clamp-1">{n.summary}</p>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-2">
            {[
              { title: 'Interactive Cryosphere Map', to: '/observatory' },
              { title: 'Live Climate Intelligence Charts', to: '/climate' },
            ].map((item, idx) => (
              <Link
                key={idx}
                to={item.to}
                className="flex justify-between items-center p-3 rounded-lg bg-[#07131F] border border-white/5 hover:border-cyan-400/40 no-underline text-xs font-semibold text-cyan-300"
              >
                <span>{item.title}</span>
                <ChevronRight size={15} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
