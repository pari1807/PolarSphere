import { useState, useEffect } from 'react';
import { Plus, ExternalLink, ShieldCheck, Archive, Edit3, Trash2, X, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';

const EMPTY_FORM = {
  title: '',
  authors: '',
  publisher: '',
  journal: '',
  year: 2026,
  region: 'both',
  category: 'Remote Sensing',
  topics: 'Arctic, Sea ice',
  abstract: '',
  keywords: '',
  doi: '',
  article_url: '',
  pdf_url: '',
  is_open_access: true,
  is_featured: false,
  status: 'published',
};

export default function AdminResearchLibrary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [verifyMap, setVerifyMap] = useState({});

  const loadItems = () => {
    setLoading(true);
    api.get('/admin-panel/research-resources/')
      .then(res => setItems(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadItems(); }, []);

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      authors: item.authors || '',
      publisher: item.publisher || '',
      journal: item.journal || '',
      year: item.year,
      region: item.region,
      category: item.category,
      topics: (item.topics || []).join(', '),
      abstract: item.abstract || '',
      keywords: item.keywords || '',
      doi: item.doi || '',
      article_url: item.article_url,
      pdf_url: item.pdf_url || '',
      is_open_access: item.is_open_access,
      is_featured: item.is_featured,
      status: item.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.patch(`/admin-panel/research-resources/${editingId}/`, form);
    } else {
      await api.post('/admin-panel/research-resources/', form);
    }
    setModalOpen(false);
    loadItems();
  };

  const verifyUrl = async (id) => {
    const res = await api.post(`/admin-panel/research-resources/${id}/verify/`);
    setVerifyMap(prev => ({ ...prev, [id]: res.data }));
    loadItems();
  };

  const setStatus = async (id, status) => {
    await api.patch(`/admin-panel/research-resources/${id}/`, { status });
    loadItems();
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this research library entry?')) return;
    await api.delete(`/admin-panel/research-resources/${id}/`);
    loadItems();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Research Library Management</h1>
          <p className="text-xs text-slate-400">Add external DOIs & publisher URLs, verify accessibility, and curate `/research-library`.</p>
        </div>
        <button
          onClick={() => { setEditingId(null); setForm(EMPTY_FORM); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus size={16} /> Add External Publication
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-xs text-slate-400 py-10 text-center">Loading research resources...</div>
        ) : items.map(item => (
          <div key={item.id} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 uppercase">{item.region_display}</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">{item.category}</span>
                <span className={`px-2 py-0.5 rounded-full uppercase ${
                  item.status === 'published' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                }`}>{item.status}</span>
                {verifyMap[item.id] && (
                  <span className="text-emerald-300">
                    Verified HTTP: Article {verifyMap[item.id].article_http_status} · PDF {verifyMap[item.id].pdf_http_status ?? 'N/A'}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-white">{item.title} ({item.year})</h3>
              <p className="text-xs text-slate-400">{item.authors} · {item.journal} · DOI: {item.doi}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs shrink-0">
              <button onClick={() => verifyUrl(item.id)} className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/15 text-cyan-300 cursor-pointer inline-flex items-center gap-1">
                <CheckCircle2 size={12} /> Verify URL
              </button>
              <a href={item.article_url} target="_blank" rel="noreferrer" className="px-2.5 py-1.5 rounded bg-white/5 text-slate-200 no-underline inline-flex items-center gap-1">
                <ExternalLink size={12} /> Source
              </a>
              <button
                onClick={() => setStatus(item.id, item.status === 'published' ? 'draft' : 'published')}
                className="px-2.5 py-1.5 rounded bg-emerald-500/15 text-emerald-300 cursor-pointer"
              >
                {item.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              <button onClick={() => setStatus(item.id, 'archived')} className="p-1.5 rounded bg-white/5 text-slate-300 cursor-pointer" title="Archive">
                <Archive size={13} />
              </button>
              <button onClick={() => openEdit(item)} className="p-1.5 rounded bg-white/5 text-cyan-300 cursor-pointer" title="Edit">
                <Edit3 size={13} />
              </button>
              <button onClick={() => deleteItem(item.id)} className="p-1.5 rounded bg-red-500/10 text-red-400 cursor-pointer" title="Delete">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-2xl w-full p-6 my-8 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">{editingId ? 'Edit External Publication' : 'Add External Publication'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Title *</label>
                <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Publisher *</label>
                  <input required value={form.publisher} onChange={e => setForm({ ...form, publisher: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Journal</label>
                  <input value={form.journal} onChange={e => setForm({ ...form, journal: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Year *</label>
                  <input type="number" required value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Region</label>
                  <select value={form.region} onChange={e => setForm({ ...form, region: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    <option value="arctic">Arctic</option>
                    <option value="antarctic">Antarctic</option>
                    <option value="both">Both Poles</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">DOI</label>
                  <input value={form.doi} onChange={e => setForm({ ...form, doi: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Authors</label>
                <input value={form.authors} onChange={e => setForm({ ...form, authors: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Publisher Article URL *</label>
                <input type="url" required value={form.article_url} onChange={e => setForm({ ...form, article_url: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Official PDF URL (Optional)</label>
                <input type="url" value={form.pdf_url} onChange={e => setForm({ ...form, pdf_url: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Filter Topics (comma-separated)</label>
                <input value={form.topics} onChange={e => setForm({ ...form, topics: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Abstract / Summary</label>
                <textarea rows={3} value={form.abstract} onChange={e => setForm({ ...form, abstract: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#168C91] text-white font-semibold cursor-pointer">Save Resource</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
