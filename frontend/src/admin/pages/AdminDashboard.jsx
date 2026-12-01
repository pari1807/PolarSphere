import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, BookOpen, Calendar, Globe, UserCheck,
  FileCheck, Ticket, Activity, ArrowRight, AlertTriangle, Plus
} from 'lucide-react';
import api from '../../api/client';
import EarthMissionGlobe from '../components/EarthMissionGlobe';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin-panel/overview/')
      .then(res => setData(res.data))
      .catch((err) => {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          'Could not load dashboard metrics from backend.'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const stations = data?.stations || [];
  const activities = data?.recent_activities || [];

  const cards = [
    { label: 'Total Registered Users', value: stats.total_users, sub: `${stats.active_users ?? 0} active · ${stats.logged_in_total ?? 0} ever logged in`, icon: Users, to: '/admin/users', accent: 'text-sky-400' },
    { label: 'Logged-In Users (24h)', value: stats.logged_in_24h, sub: `${stats.active_sessions ?? 0} active sessions`, icon: UserCheck, to: '/admin/analytics', accent: 'text-emerald-400' },
    { label: 'Total Research Papers', value: stats.total_papers, sub: `${stats.draft_papers ?? 0} drafts · ${stats.archived_papers ?? 0} archived`, icon: BookOpen, to: '/admin/research', accent: 'text-cyan-400' },
    { label: 'Published Research', value: stats.published_papers, sub: 'Live on public hub', icon: FileCheck, to: '/admin/research', accent: 'text-teal-400' },
    { label: 'Total Communities', value: stats.total_communities, sub: `${stats.published_communities ?? 0} published spaces`, icon: Globe, to: '/admin/communities', accent: 'text-indigo-400' },
    { label: 'Upcoming Events', value: stats.upcoming_events, sub: 'Scheduled scientific briefings', icon: Calendar, to: '/admin/events', accent: 'text-amber-400' },
    { label: 'Event Registrations', value: stats.total_registrations, sub: 'Confirmed delegate seats', icon: Ticket, to: '/admin/events', accent: 'text-pink-400' },
    { label: 'Moderation Queue', value: (stats.pending_reports ?? 0) + (stats.pending_questions ?? 0), sub: `${stats.pending_reports ?? 0} reports · ${stats.pending_questions ?? 0} Q&A`, icon: AlertTriangle, to: '/admin/communities', accent: 'text-rose-400' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Scientific Global Mission Control</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Live PolarSphere telemetry, orbital earth visualization, and real-time database command center.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/research"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold no-underline"
          >
            <Plus size={14} /> Upload Research
          </Link>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 no-underline"
          >
            <Plus size={14} /> New Event
          </Link>
        </div>
      </div>

      {/* 3D Interactive Earth & Satellites Centerpiece */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
          <AlertTriangle size={16} className="shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}
      <EarthMissionGlobe stations={stations} />

      {/* Live Database Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <Link
              key={idx}
              to={c.to}
              className="bg-[#0B1C2D] border border-white/10 hover:border-cyan-400/40 rounded-xl p-5 no-underline transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">{c.label}</span>
                <Icon size={18} className={c.accent} />
              </div>
              <div className="text-2xl font-bold font-mono text-white">
                {loading ? '—' : (c.value ?? 0)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                <span>{c.sub}</span>
                <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Platform Activities + Quick Module Links */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity size={16} className="text-cyan-400" />
              Recent Platform Activities (Live Database Stream)
            </h3>
            <span className="text-[11px] font-mono text-emerald-400">Synced</span>
          </div>

          {activities.length === 0 ? (
            <div className="text-xs text-slate-400 py-8 text-center">No recent database events recorded.</div>
          ) : (
            <div className="space-y-2.5">
              {activities.map((act, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-[#07131F] border border-white/5 text-xs">
                  <div>
                    <div className="font-medium text-slate-100">{act.title}</div>
                    <div className="text-[11px] text-slate-400">{act.meta}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 whitespace-nowrap">
                    {new Date(act.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white mb-2">Command Modules</h3>
          {[
            { to: '/admin/research', title: 'Research Repository', desc: 'Upload PDFs, manage drafts & feature studies' },
            { to: '/admin/communities', title: 'Communities & Moderation', desc: 'Approve members, resolve reports & scientist Q&A' },
            { to: '/admin/events', title: 'Events & Registrations', desc: 'Schedule symposia, caps & review participants' },
            { to: '/admin/content', title: 'Content & Media Studio', desc: 'Manage learning articles, news, photos & videos' },
            { to: '/admin/health', title: 'API & System Health', desc: 'Live NASA, Copernicus, NOAA & NSIDC diagnostics' },
          ].map((m, idx) => (
            <Link
              key={idx}
              to={m.to}
              className="block p-3 rounded-lg bg-[#07131F] border border-white/5 hover:border-cyan-400/35 no-underline transition-colors"
            >
              <div className="text-xs font-semibold text-white">{m.title}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{m.desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
