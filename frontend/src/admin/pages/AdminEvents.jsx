import { useState, useEffect } from 'react';
import {
  Plus, Calendar, Users, Edit3, Trash2, X, Ban, CheckCircle
} from 'lucide-react';
import api from '../../api/client';

const EMPTY_EVENT = {
  title: '',
  event_type: 'webinar',
  speaker_name: '',
  speaker_title: '',
  start_time: '',
  end_time: '',
  registration_deadline: '',
  max_participants: '',
  venue: 'Virtual Live Stream',
  meeting_url: '',
  description: '',
  agenda: '',
  status: 'published',
};

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [bannerFile, setBannerFile] = useState(null);
  const [regsDrawer, setRegsDrawer] = useState(null);
  const [registrations, setRegistrations] = useState([]);

  const loadEvents = () => {
    setLoading(true);
    api.get('/admin-panel/events/')
      .then(res => setEvents(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadEvents(); }, []);

  const toLocalInput = (iso) => (iso ? iso.slice(0, 16) : '');

  const openEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      event_type: ev.event_type,
      speaker_name: ev.speaker_name,
      speaker_title: ev.speaker_title || '',
      start_time: toLocalInput(ev.start_time),
      end_time: toLocalInput(ev.end_time),
      registration_deadline: toLocalInput(ev.registration_deadline),
      max_participants: ev.max_participants || '',
      venue: ev.venue,
      meeting_url: ev.meeting_url || '',
      description: ev.description || '',
      agenda: ev.agenda || '',
      status: ev.status || (ev.is_published ? 'published' : 'draft'),
    });
    setBannerFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
    });
    if (bannerFile) fd.append('banner_image', bannerFile);
    const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
    if (editingId) {
      await api.patch(`/admin-panel/events/${editingId}/`, fd, cfg);
    } else {
      await api.post('/admin-panel/events/', fd, cfg);
    }
    setModalOpen(false);
    loadEvents();
  };

  const updateStatus = async (ev, status) => {
    await api.patch(`/admin-panel/events/${ev.id}/`, { status, is_published: status !== 'draft' });
    loadEvents();
  };

  const viewRegistrations = async (ev) => {
    setRegsDrawer(ev);
    const res = await api.get(`/admin-panel/events/${ev.id}/registrations/`);
    setRegistrations(res.data);
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    await api.delete(`/admin-panel/events/${id}/`);
    loadEvents();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Scientific Events Management</h1>
          <p className="text-xs text-slate-400">Schedule future symposia, configure capacity & deadlines, and inspect registered delegates.</p>
        </div>
        <button
          onClick={() => { setEditingId(null); setForm(EMPTY_EVENT); setBannerFile(null); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus size={16} /> Create Event
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-2 text-center py-12 text-xs text-slate-400">Loading events...</div>
        ) : events.map(ev => (
          <div key={ev.id} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase">{ev.type_display}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                  ev.status === 'cancelled' ? 'bg-red-500/15 text-red-300' :
                  ev.is_published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                }`}>
                  {ev.status === 'cancelled' ? 'Cancelled' : ev.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-1">{ev.title}</h3>
              <p className="text-xs text-slate-400 mb-2">{ev.speaker_name} {ev.speaker_title && `· ${ev.speaker_title}`}</p>
              <div className="text-[11px] font-mono text-slate-300 space-y-1 bg-[#07131F] p-3 rounded-lg border border-white/5">
                <div>Start: {new Date(ev.start_time).toLocaleString()}</div>
                <div>Venue: {ev.venue}</div>
                <div>
                  Registrations: <span className="text-cyan-300 font-bold">{ev.registrations_count}</span>
                  {ev.max_participants ? ` / ${ev.max_participants} max` : ' (Unlimited)'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-1.5 text-xs">
              <button onClick={() => viewRegistrations(ev)} className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/15 text-white cursor-pointer inline-flex items-center gap-1">
                <Users size={12} /> Participants ({ev.registrations_count})
              </button>
              <button onClick={() => openEdit(ev)} className="px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 text-cyan-300 cursor-pointer inline-flex items-center gap-1">
                <Edit3 size={12} /> Reschedule / Edit
              </button>
              {ev.status !== 'cancelled' ? (
                <button onClick={() => updateStatus(ev, 'cancelled')} className="px-2.5 py-1.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 cursor-pointer inline-flex items-center gap-1">
                  <Ban size={12} /> Cancel
                </button>
              ) : (
                <button onClick={() => updateStatus(ev, 'published')} className="px-2.5 py-1.5 rounded bg-emerald-500/15 text-emerald-300 cursor-pointer inline-flex items-center gap-1">
                  <CheckCircle size={12} /> Republish
                </button>
              )}
              <button onClick={() => deleteEvent(ev.id)} className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-2xl w-full p-6 my-8 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">{editingId ? 'Edit / Reschedule Event' : 'Create Scientific Event'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Event Title *</label>
                <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Type</label>
                  <select value={form.event_type} onChange={e => setForm({ ...form, event_type: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    <option value="webinar">Virtual Webinar</option>
                    <option value="symposium">Scientific Symposium</option>
                    <option value="workshop">Workshop</option>
                    <option value="briefing">Policy Briefing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Speaker Name *</label>
                  <input required value={form.speaker_name} onChange={e => setForm({ ...form, speaker_name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Speaker Title</label>
                  <input value={form.speaker_title} onChange={e => setForm({ ...form, speaker_title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Start Time *</label>
                  <input type="datetime-local" required value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">End Time *</label>
                  <input type="datetime-local" required value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Registration Deadline</label>
                  <input type="datetime-local" value={form.registration_deadline} onChange={e => setForm({ ...form, registration_deadline: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Venue / Hub</label>
                  <input value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Online Meeting URL</label>
                  <input type="url" value={form.meeting_url} onChange={e => setForm({ ...form, meeting_url: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Max Participants</label>
                  <input type="number" value={form.max_participants} onChange={e => setForm({ ...form, max_participants: e.target.value })} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description *</label>
                <textarea rows={3} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Banner Image</label>
                  <input type="file" accept="image/*" onChange={e => setBannerFile(e.target.files[0])} className="text-slate-300" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#168C91] text-white font-semibold cursor-pointer">Save Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registrations Drawer */}
      {regsDrawer && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h3 className="font-bold text-white">Registered Participants — {regsDrawer.title}</h3>
              <button onClick={() => setRegsDrawer(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
              {registrations.length === 0 ? (
                <p className="text-slate-400 text-center py-6">No delegates registered yet.</p>
              ) : registrations.map(r => (
                <div key={r.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-white">{r.username} <span className="text-slate-400 font-normal">({r.role})</span></div>
                    <div className="text-[11px] text-slate-400">{r.email} {r.institution && `· ${r.institution}`}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{new Date(r.registered_at).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
