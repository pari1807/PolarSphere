import { useState, useEffect } from 'react';
import { Plus, Star, Trash2, BookOpen, Newspaper, Video, Camera, Compass, X } from 'lucide-react';
import api from '../../api/client';

const TABS = [
  { key: 'topics', label: 'Educational Articles & Learning', icon: BookOpen },
  { key: 'news', label: 'Scientific News & Announcements', icon: Newspaper },
  { key: 'videos', label: 'Videos & Lectures', icon: Video },
  { key: 'photos', label: 'Field Media Photos', icon: Camera },
  { key: 'stories', label: 'Expedition Stories', icon: Compass },
];

export default function AdminContent() {
  const [tab, setTab] = useState('topics');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({});
  const [imageFile, setImageFile] = useState(null);

  const loadItems = () => {
    setLoading(true);
    api.get(`/admin-panel/content/${tab}/`)
      .then(res => setItems(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadItems(); }, [tab]);

  const toggleFlag = async (item, field) => {
    await api.patch(`/admin-panel/content/${tab}/${item.id}/`, { [field]: !item[field] });
    loadItems();
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this content item?')) return;
    await api.delete(`/admin-panel/content/${tab}/${id}/`);
    loadItems();
  };

  const openCreate = () => {
    setForm({
      title: '',
      level: 'beginner',
      overview: '',
      content: '',
      summary: '',
      category: tab === 'videos' ? 'webinars' : tab === 'photos' ? 'expeditions' : 'Scientific News',
      video_url: '',
      description: '',
      caption: '',
      photographer: '',
      location: '',
      is_published: true,
      is_featured: false,
      is_announcement: false,
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
    });
    if (imageFile) fd.append('image', imageFile);
    await api.post(`/admin-panel/content/${tab}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setModalOpen(false);
    loadItems();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Content & Media Studio</h1>
          <p className="text-xs text-slate-400">Manage educational articles, announcements, videos, media galleries, and featured items.</p>
        </div>
        {tab !== 'stories' && (
          <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer">
            <Plus size={16} /> Add {tab === 'topics' ? 'Article / Resource' : tab === 'news' ? 'News / Announcement' : tab.slice(0, -1)}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === t.key ? 'bg-[#168C91] text-white' : 'bg-[#0B1C2D] text-slate-400 border border-white/10 hover:text-white'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Items Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400">Loading content...</div>
        ) : items.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-[#0B1C2D] border border-white/10 rounded-xl text-xs text-slate-400">
            No items in this category yet.
          </div>
        ) : items.map(item => (
          <div key={item.id} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                  {item.level_display || item.category_display || item.category || item.expedition_name || 'Content'}
                </span>
                <div className="flex gap-1">
                  {item.is_announcement && <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">Announcement</span>}
                  {item.is_featured && <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">Featured</span>}
                </div>
              </div>
              <h3 className="font-bold text-sm text-white mb-1">{item.title}</h3>
              <p className="text-xs text-slate-400 line-clamp-3">
                {item.overview || item.summary || item.description || item.caption || item.lead_paragraph}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <div className="flex gap-1.5">
                <button
                  onClick={() => toggleFlag(item, 'is_published')}
                  className={`px-2.5 py-1 rounded font-mono text-[10px] cursor-pointer ${
                    item.is_published !== false ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-600/30 text-slate-300'
                  }`}
                >
                  {item.is_published !== false ? 'Published' : 'Hidden'}
                </button>
                <button
                  onClick={() => toggleFlag(item, 'is_featured')}
                  className={`p-1 rounded cursor-pointer ${item.is_featured ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-slate-400'}`}
                  title="Toggle Featured"
                >
                  <Star size={13} />
                </button>
              </div>
              <button onClick={() => deleteItem(item.id)} className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">Create {tab}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Title *</label>
                <input required value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              {tab === 'topics' && (
                <>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Level</label>
                    <select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Overview *</label>
                    <textarea rows={2} required value={form.overview || ''} onChange={e => setForm({ ...form, overview: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Full Article Content *</label>
                    <textarea rows={4} required value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                </>
              )}

              {tab === 'news' && (
                <>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Category</label>
                    <input value={form.category || ''} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Summary *</label>
                    <textarea rows={3} required value={form.summary || ''} onChange={e => setForm({ ...form, summary: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="is_ann" checked={!!form.is_announcement} onChange={e => setForm({ ...form, is_announcement: e.target.checked })} />
                    <label htmlFor="is_ann" className="text-slate-300">Mark as Platform Announcement</label>
                  </div>
                </>
              )}

              {tab === 'videos' && (
                <>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Video Embed / URL *</label>
                    <input type="url" required value={form.video_url || ''} onChange={e => setForm({ ...form, video_url: e.target.value })} placeholder="https://youtube.com/..." className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Description *</label>
                    <textarea rows={3} required value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                </>
              )}

              {tab === 'photos' && (
                <>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Image File *</label>
                    <input type="file" accept="image/*" required onChange={e => setImageFile(e.target.files[0])} className="text-slate-300" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Location" value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} className="px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                    <input placeholder="Photographer" value={form.photographer || ''} onChange={e => setForm({ ...form, photographer: e.target.value })} className="px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <textarea rows={2} placeholder="Caption" value={form.caption || ''} onChange={e => setForm({ ...form, caption: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </>
              )}

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 text-slate-300">
                  <input type="checkbox" checked={!!form.is_published} onChange={e => setForm({ ...form, is_published: e.target.checked })} /> Published
                </label>
                <label className="flex items-center gap-1.5 text-slate-300">
                  <input type="checkbox" checked={!!form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} /> Featured
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#168C91] text-white font-semibold cursor-pointer">Publish Content</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
