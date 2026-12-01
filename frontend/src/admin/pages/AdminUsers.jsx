import { useState, useEffect } from 'react';
import { Search, Users, UserCheck, UserX, UserPlus, Eye, X, Shield } from 'lucide-react';
import api from '../../api/client';

export default function AdminUsers() {
  const [summary, setSummary] = useState({});
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = () => {
    setLoading(true);
    let url = `/admin-panel/users/?role=${roleFilter}`;
    if (search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
    if (activeFilter !== 'all') url += `&active=${activeFilter}`;
    api.get(url)
      .then(res => {
        setSummary(res.data.summary || {});
        setUsers(res.data.users || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter, activeFilter]);

  const toggleActive = async (u) => {
    try {
      await api.patch(`/admin-panel/users/${u.id}/`, { is_active: !u.is_active });
      loadUsers();
      if (selectedUser?.id === u.id) {
        setSelectedUser({ ...selectedUser, is_active: !u.is_active });
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update user status.');
    }
  };

  const changeRole = async (u, newRole) => {
    const res = await api.patch(`/admin-panel/users/${u.id}/`, { role: newRole });
    loadUsers();
    if (selectedUser?.id === u.id) {
      setSelectedUser({ ...selectedUser, role: res.data.role, role_display: res.data.role_display });
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">User Directory & Access Management</h1>
        <p className="text-xs text-slate-400">Monitor registrations, inspect event & community memberships, and authorize account roles.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Registered', val: summary.total_users ?? 0, icon: Users, color: 'text-sky-400' },
          { label: 'Active Accounts', val: summary.active_users ?? 0, icon: UserCheck, color: 'text-emerald-400' },
          { label: 'Inactive Accounts', val: summary.inactive_users ?? 0, icon: UserX, color: 'text-rose-400' },
          { label: 'New (Last 7 Days)', val: summary.new_last_7_days ?? 0, icon: UserPlus, color: 'text-amber-400' },
        ].map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span>{k.label}</span>
                <Icon size={16} className={k.color} />
              </div>
              <div className="text-2xl font-bold font-mono text-white">{k.val}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search username, email, institution, country..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && loadUsers()}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#07131F] border border-white/10 text-sm text-white"
          />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="px-3 py-2 rounded-lg bg-[#07131F] border border-white/10 text-xs text-white">
          <option value="all">All Roles</option>
          <option value="researcher">Polar Researcher</option>
          <option value="student">University Student</option>
          <option value="educator">Educator</option>
          <option value="policymaker">Climate Analyst</option>
          <option value="public">General Public</option>
        </select>
        <select value={activeFilter} onChange={e => setActiveFilter(e.target.value)} className="px-3 py-2 rounded-lg bg-[#07131F] border border-white/10 text-xs text-white">
          <option value="all">All Status</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
        <button onClick={loadUsers} className="px-4 py-2 rounded-lg bg-[#168C91] text-white text-xs font-semibold cursor-pointer">
          Filter
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-[#0B1C2D] border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#07131F] text-slate-400 uppercase font-mono border-b border-white/10">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Institution / Country</th>
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading users...</td></tr>
              ) : users.map(u => (
                <tr key={u.id} className="hover:bg-white/5">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      {u.username}
                      {u.is_superuser && <Shield size={12} className="text-cyan-400" title="Superuser" />}
                    </div>
                    <div className="text-[11px] text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-300">{u.role_display}</td>
                  <td className="px-4 py-3.5 text-slate-400">{u.institution || '—'} {u.country && `(${u.country})`}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300">
                    {u.registrations_count} events · {u.community_memberships?.length ?? 0} comms · {u.bookmarks_count} saved
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">
                    {new Date(u.date_joined).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${u.is_active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => setSelectedUser(u)} className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-white cursor-pointer inline-flex items-center gap-1">
                      <Eye size={12} /> Inspect
                    </button>
                    <button onClick={() => toggleActive(u)} className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-amber-300 cursor-pointer">
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Inspector Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-3 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedUser.username}</h3>
                <p className="text-slate-400">{selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#07131F] p-3 rounded-lg border border-white/5">
              <div><span className="text-slate-400 block">Institution</span>{selectedUser.institution || 'None'}</div>
              <div><span className="text-slate-400 block">Country</span>{selectedUser.country || 'None'}</div>
              <div><span className="text-slate-400 block">Joined</span>{new Date(selectedUser.date_joined).toLocaleString()}</div>
              <div><span className="text-slate-400 block">Last Login</span>{selectedUser.last_login ? new Date(selectedUser.last_login).toLocaleString() : 'Never'}</div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Assign Role</label>
              <select
                value={selectedUser.role}
                onChange={e => changeRole(selectedUser, e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white"
              >
                <option value="researcher">Polar Researcher</option>
                <option value="student">University Student</option>
                <option value="educator">Educator</option>
                <option value="policymaker">Climate Analyst / Policymaker</option>
                <option value="public">General Public / Explorer</option>
              </select>
            </div>

            <div>
              <h4 className="font-bold text-white mb-1.5">Event Registrations ({selectedUser.event_registrations?.length ?? 0})</h4>
              <div className="space-y-1 max-h-28 overflow-y-auto">
                {selectedUser.event_registrations?.length ? selectedUser.event_registrations.map(er => (
                  <div key={er.id} className="p-2 rounded bg-[#07131F] flex justify-between">
                    <span>{er.event__title}</span>
                    <span className="font-mono text-slate-400">{new Date(er.registered_at).toLocaleDateString()}</span>
                  </div>
                )) : <p className="text-slate-400">No event registrations.</p>}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-white mb-1.5">Community Memberships ({selectedUser.community_memberships?.length ?? 0})</h4>
              <div className="space-y-1 max-h-28 overflow-y-auto">
                {selectedUser.community_memberships?.length ? selectedUser.community_memberships.map(cm => (
                  <div key={cm.id} className="p-2 rounded bg-[#07131F] flex justify-between">
                    <span>{cm.community__name} ({cm.role})</span>
                    <span className="font-mono text-cyan-300">{cm.status}</span>
                  </div>
                )) : <p className="text-slate-400">No community memberships.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
