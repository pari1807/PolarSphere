import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area
} from 'recharts';
import { AlertCircle, Users, LogIn, Activity, UserCheck } from 'lucide-react';
import api from '../../api/client';

export default function AdminAnalytics() {
  const [days, setDays] = useState('30');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(`/admin-panel/analytics/?days=${days}`)
      .then(res => setData(res.data))
      .catch((err) => {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          'Failed to fetch analytics data. Please verify your administrator session and backend URL.'
        );
      })
      .finally(() => setLoading(false));
  }, [days]);

  const usersSummary = data?.users_summary || {};

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Analytics & User Activity</h1>
          <p className="text-xs text-slate-400">Live user logins, registrations, and engagement computed directly from the database.</p>
        </div>
        <div className="inline-flex rounded-lg border border-white/10 bg-[#0B1C2D] p-1">
          {[
            { key: '7', label: '7 Days' },
            { key: '30', label: '30 Days' },
            { key: '90', label: '90 Days' },
            { key: 'all', label: 'All Time' },
          ].map(opt => (
            <button
              key={opt.key}
              onClick={() => setDays(opt.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                days === opt.key ? 'bg-[#168C91] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-center gap-2.5">
          <AlertCircle size={16} className="shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* User Login & Account KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Users',
            val: usersSummary.total_users ?? 0,
            sub: `${usersSummary.active_users ?? 0} active accounts`,
            icon: Users,
            color: 'text-sky-400',
          },
          {
            label: 'Logged-In Users (24h)',
            val: usersSummary.logged_in_24h ?? 0,
            sub: `${usersSummary.logged_in_in_period ?? 0} in selected window`,
            icon: LogIn,
            color: 'text-emerald-400',
          },
          {
            label: 'Ever Signed In',
            val: usersSummary.logged_in_total ?? 0,
            sub: 'Accounts with login history',
            icon: UserCheck,
            color: 'text-cyan-400',
          },
          {
            label: 'Active Sessions',
            val: usersSummary.active_sessions ?? 0,
            sub: 'Valid non-expired sessions',
            icon: Activity,
            color: 'text-amber-400',
          },
        ].map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{k.label}</span>
                <Icon size={16} className={k.color} />
              </div>
              <div className="text-2xl font-bold font-mono text-white mt-1">{loading ? '—' : k.val}</div>
              <div className="text-[11px] text-slate-400 mt-1">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Period Engagement Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Forum Discussions', val: data?.engagement?.total_threads ?? 0 },
          { label: 'Scientist Questions', val: data?.engagement?.total_questions ?? 0 },
          { label: 'Event Registrations', val: data?.engagement?.total_registrations_in_period ?? 0 },
          { label: 'Papers Added in Window', val: data?.engagement?.total_papers_in_period ?? 0 },
        ].map((k, idx) => (
          <div key={idx} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400">{k.label}</div>
            <div className="text-2xl font-bold font-mono text-white mt-1">{loading ? '—' : k.val}</div>
          </div>
        ))}
      </div>

      {/* Charts: Logins + Registrations + Categories */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">User Logins Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.login_activity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                <Area type="monotone" dataKey="count" name="Logins" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">User Registrations Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.user_growth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                <Area type="monotone" dataKey="count" name="New Users" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Research Publications by Category</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.paper_by_category || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                <Bar dataKey="count" name="Papers" fill="#168C91" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent User Logins + Roles */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Recent User Logins</h3>
          <div className="space-y-2 text-xs">
            {(data?.recent_logins || []).length === 0 ? (
              <p className="text-slate-400">No recorded sign-ins yet.</p>
            ) : data.recent_logins.map(u => (
              <div key={u.id} className="p-2.5 rounded-lg bg-[#07131F] border border-white/5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-white">{u.username}</span>
                  {u.is_staff && <span className="ml-2 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono">STAFF</span>}
                  <div className="text-[11px] text-slate-400">{u.role}{u.institution ? ` · ${u.institution}` : ''}</div>
                </div>
                <span className="font-mono text-[11px] text-emerald-300 shrink-0">
                  {u.last_login ? new Date(u.last_login).toLocaleString() : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">User Role Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.user_roles || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="role" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                <Bar dataKey="count" name="Users" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Leaderboards */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Most Viewed & Downloaded Research</h3>
          <div className="space-y-2 text-xs">
            {(data?.most_viewed_papers || []).map(p => (
              <div key={p.id} className="p-2.5 rounded-lg bg-[#07131F] border border-white/5 flex justify-between gap-2">
                <span className="truncate text-slate-200">{p.title}</span>
                <span className="font-mono text-cyan-300 shrink-0">{p.view_count}v / {p.download_count}d</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Most Active Communities</h3>
          <div className="space-y-2 text-xs">
            {(data?.most_active_communities || []).length === 0 ? (
              <p className="text-slate-400">No communities yet.</p>
            ) : data.most_active_communities.map(c => (
              <div key={c.id} className="p-2.5 rounded-lg bg-[#07131F] border border-white/5 flex justify-between gap-2">
                <span className="truncate text-slate-200">{c.name}</span>
                <span className="font-mono text-emerald-300 shrink-0">{c.members} members</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Event Participation</h3>
          <div className="space-y-2 text-xs">
            {(data?.event_participation || []).map(ev => (
              <div key={ev.id} className="p-2.5 rounded-lg bg-[#07131F] border border-white/5 flex justify-between gap-2">
                <span className="truncate text-slate-200">{ev.title}</span>
                <span className="font-mono text-amber-300 shrink-0">{ev.registrations_count} reg</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
