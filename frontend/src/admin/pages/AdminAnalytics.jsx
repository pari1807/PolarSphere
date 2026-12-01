import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area
} from 'recharts';
import api from '../../api/client';

export default function AdminAnalytics() {
  const [days, setDays] = useState('30');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/admin-panel/analytics/?days=${days}`)
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, [days]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Analytics & Engagement</h1>
          <p className="text-xs text-slate-400">Live aggregates computed directly from PostgreSQL/SQLite platform tables.</p>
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

      {/* Period Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Forum Discussions', val: data?.engagement?.total_threads ?? 0 },
          { label: 'Scientist Questions', val: data?.engagement?.total_questions ?? 0 },
          { label: 'Registrations in Window', val: data?.engagement?.total_registrations_in_period ?? 0 },
          { label: 'Papers Added in Window', val: data?.engagement?.total_papers_in_period ?? 0 },
        ].map((k, idx) => (
          <div key={idx} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400">{k.label}</div>
            <div className="text-2xl font-bold font-mono text-white mt-1">{loading ? '—' : k.val}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">User Registrations Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.user_growth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                <Area type="monotone" dataKey="count" name="New Users" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Research Publications by Category</h3>
          <div className="h-64">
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
