import { useState, useEffect } from 'react';
import {
  Plus, Users, Shield, CheckCircle, XCircle, Edit3, Trash2, X, MessageSquare
} from 'lucide-react';
import api from '../../api/client';

const EMPTY_COMM = {
  name: '',
  category: 'Glaciology',
  description: '',
  membership_policy: 'open',
  is_published: true,
};

export default function AdminCommunities() {
  const [communities, setCommunities] = useState([]);
  const [moderation, setModeration] = useState({ reports: [], questions: [] });
  const [activeTab, setActiveTab] = useState('communities');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COMM);
  const [coverFile, setCoverFile] = useState(null);
  const [membersDrawer, setMembersDrawer] = useState(null);
  const [members, setMembers] = useState([]);
  const [answerDrafts, setAnswerDrafts] = useState({});

  const loadData = () => {
    api.get('/admin-panel/communities/').then(r => setCommunities(r.data));
    api.get('/admin-panel/moderation/').then(r => setModeration(r.data));
  };

  useEffect(() => { loadData(); }, []);

  const openMembers = async (comm) => {
    setMembersDrawer(comm);
    const res = await api.get(`/admin-panel/communities/${comm.id}/members/`);
    setMembers(res.data);
  };

  const updateMembership = async (membershipId, status) => {
    await api.patch(`/admin-panel/memberships/${membershipId}/`, { status });
    if (membersDrawer) openMembers(membersDrawer);
    loadData();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (coverFile) fd.append('cover_image', coverFile);
    const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
    if (editingId) {
      await api.patch(`/admin-panel/communities/${editingId}/`, fd, cfg);
    } else {
      await api.post('/admin-panel/communities/', fd, cfg);
    }
    setModalOpen(false);
    loadData();
  };

  const togglePublish = async (c) => {
    await api.patch(`/admin-panel/communities/${c.id}/`, { is_published: !c.is_published });
    loadData();
  };

  const deleteComm = async (id) => {
    if (!window.confirm('Delete this community?')) return;
    await api.delete(`/admin-panel/communities/${id}/`);
    loadData();
  };

  const resolveReport = async (id, status) => {
    await api.patch(`/admin-panel/reports/${id}/`, { status });
    loadData();
  };

  const approveAnswerQuestion = async (q) => {
    await api.patch(`/admin-panel/questions/${q.id}/`, {
      answer_text: answerDrafts[q.id] ?? q.answer_text,
      is_approved: true,
    });
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Communities & Moderation Center</h1>
          <p className="text-xs text-slate-400">Create polar science communities, approve members, and moderate reports & Q&A.</p>
        </div>
        <button
          onClick={() => { setEditingId(null); setForm(EMPTY_COMM); setCoverFile(null); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus size={16} /> Create Community
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('communities')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${activeTab === 'communities' ? 'bg-[#168C91] text-white' : 'bg-[#0B1C2D] text-slate-400 border border-white/10'}`}
        >
          Communities ({communities.length})
        </button>
        <button
          onClick={() => setActiveTab('moderation')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${activeTab === 'moderation' ? 'bg-[#168C91] text-white' : 'bg-[#0B1C2D] text-slate-400 border border-white/10'}`}
        >
          Moderation & Scientist Q&A ({moderation.reports.length + moderation.questions.length})
        </button>
      </div>

      {activeTab === 'communities' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {communities.length === 0 ? (
            <div className="col-span-full bg-[#0B1C2D] border border-white/10 rounded-xl p-10 text-center text-xs text-slate-400">
              No communities created yet. Click "Create Community" to launch the first scientific community.
            </div>
          ) : communities.map(c => (
            <div key={c.id} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase">{c.category}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${c.is_published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                    {c.is_published ? 'Published' : 'Unpublished'}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-1">{c.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-3 mb-3">{c.description}</p>
                <div className="text-[11px] font-mono text-slate-400">
                  Policy: {c.policy_display} · {c.members_count} members
                  {c.pending_requests_count > 0 && (
                    <span className="text-amber-300 ml-2">({c.pending_requests_count} pending)</span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap gap-1.5 text-xs">
                <button onClick={() => openMembers(c)} className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/15 text-white cursor-pointer inline-flex items-center gap-1">
                  <Users size={12} /> Members
                </button>
                <button onClick={() => togglePublish(c)} className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/15 text-cyan-300 cursor-pointer">
                  {c.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  onClick={() => {
                    setEditingId(c.id);
                    setForm({ name: c.name, category: c.category, description: c.description, membership_policy: c.membership_policy, is_published: c.is_published });
                    setModalOpen(true);
                  }}
                  className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                >
                  <Edit3 size={13} />
                </button>
                <button onClick={() => deleteComm(c.id)} className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Reported Content */}
          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Shield size={16} className="text-rose-400" /> Reported Content</h3>
            {moderation.reports.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No content reports pending.</p>
            ) : moderation.reports.map(r => (
              <div key={r.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="font-mono text-cyan-300">{r.target_type} #{r.target_id}</span>
                  <span className="text-slate-400 uppercase font-mono text-[10px]">{r.status}</span>
                </div>
                <p className="text-slate-200">{r.reason}</p>
                <div className="flex gap-2">
                  <button onClick={() => resolveReport(r.id, 'resolved')} className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 cursor-pointer">Resolve</button>
                  <button onClick={() => resolveReport(r.id, 'dismissed')} className="px-2.5 py-1 rounded bg-white/10 text-slate-300 cursor-pointer">Dismiss</button>
                </div>
              </div>
            ))}
          </div>

          {/* Ask a Scientist Approval */}
          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><MessageSquare size={16} className="text-cyan-400" /> Ask a Scientist Queue</h3>
            {moderation.questions.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No community questions submitted yet.</p>
            ) : moderation.questions.map(q => (
              <div key={q.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 text-xs space-y-2">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>{q.user_name} · {q.topic}</span>
                  <span className={q.is_approved ? 'text-emerald-300' : 'text-amber-300'}>{q.is_approved ? 'Approved' : 'Pending'}</span>
                </div>
                <p className="font-semibold text-white">{q.question_text}</p>
                <textarea
                  rows={2}
                  placeholder="Write official scientific answer..."
                  value={answerDrafts[q.id] ?? q.answer_text ?? ''}
                  onChange={e => setAnswerDrafts({ ...answerDrafts, [q.id]: e.target.value })}
                  className="w-full p-2 rounded bg-[#0B1C2D] border border-white/10 text-white"
                />
                <button onClick={() => approveAnswerQuestion(q)} className="px-3 py-1 rounded bg-[#168C91] text-white font-semibold cursor-pointer">
                  Approve & Save Answer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">{editingId ? 'Edit Community' : 'Create Polar Community'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Community Name *</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Membership Policy</label>
                  <select value={form.membership_policy} onChange={e => setForm({ ...form, membership_policy: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    <option value="open">Open (Instant Join)</option>
                    <option value="approval">Approval Required</option>
                    <option value="invite">Invite Only</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description *</label>
                <textarea rows={3} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cover Image</label>
                <input type="file" accept="image/*" onChange={e => setCoverFile(e.target.files[0])} className="text-slate-300" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="comm_pub" checked={form.is_published} onChange={e => setForm({ ...form, is_published: e.target.checked })} />
                <label htmlFor="comm_pub" className="text-slate-300">Publish immediately to public Community page</label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#168C91] text-white font-semibold cursor-pointer">Save Community</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Drawer */}
      {membersDrawer && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h3 className="font-bold text-white">{membersDrawer.name} — Members</h3>
              <button onClick={() => setMembersDrawer(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
              {members.length === 0 ? (
                <p className="text-slate-400 text-center py-6">No members yet.</p>
              ) : members.map(m => (
                <div key={m.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{m.username} <span className="text-slate-400 font-normal">({m.role})</span></div>
                    <div className="text-[11px] text-slate-400">{m.email} · Status: {m.status}</div>
                  </div>
                  <div className="flex gap-1.5">
                    {m.status !== 'approved' && (
                      <button onClick={() => updateMembership(m.id, 'approved')} className="p-1.5 rounded bg-emerald-500/15 text-emerald-300 cursor-pointer" title="Approve"><CheckCircle size={14} /></button>
                    )}
                    {m.status !== 'rejected' && (
                      <button onClick={() => updateMembership(m.id, 'rejected')} className="p-1.5 rounded bg-red-500/15 text-red-400 cursor-pointer" title="Reject"><XCircle size={14} /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
