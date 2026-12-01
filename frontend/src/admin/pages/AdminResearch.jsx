import { useState, useEffect } from 'react';
import {
  Plus, Search, FileText, CheckCircle, Archive, Edit3, Trash2, X, Upload, Eye
} from 'lucide-react';
import api, { resolveBackendUrl } from '../../api/client';

const EMPTY_FORM = {
  title: '',
  category: '',
  authors: '',
  institution: '',
  year: new Date().getFullYear(),
  publication_date: '',
  abstract: '',
  plain_summary: '',
  reading_level: 'intermediate',
  keywords: '',
  doi: '',
  status: 'draft',
  is_featured: false,
};

export default function AdminResearch() {
  const [papers, setPapers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pdfFile, setPdfFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = () => {
    setLoading(true);
    let url = `/admin-panel/papers/?status=${statusFilter}`;
    if (search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
    Promise.all([
      api.get(url),
      api.get('/research/categories/'),
    ])
      .then(([pRes, cRes]) => {
        setPapers(pRes.data);
        setCategories(cRes.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const openNewModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?.id || '' });
    setPdfFile(null);
    setCoverFile(null);
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setForm({
      title: p.title || '',
      category: p.category || categories[0]?.id || '',
      authors: p.authors || '',
      institution: p.institution || '',
      year: p.year || 2025,
      publication_date: p.publication_date || '',
      abstract: p.abstract || '',
      plain_summary: p.plain_summary || '',
      reading_level: p.reading_level || 'intermediate',
      keywords: p.keywords || (p.keywords_list ? p.keywords_list.join(', ') : ''),
      doi: p.doi || '',
      status: p.status || 'published',
      is_featured: !!p.is_featured,
    });
    setPdfFile(null);
    setCoverFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e, overrideStatus = null) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      const payload = { ...form, status: overrideStatus || form.status };
      Object.entries(payload).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      if (pdfFile) fd.append('pdf_file', pdfFile);
      if (coverFile) fd.append('cover_image', coverFile);

      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingId) {
        await api.patch(`/admin-panel/papers/${editingId}/`, fd, cfg);
      } else {
        await api.post('/admin-panel/papers/', fd, cfg);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Could not save research paper.');
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (id, newStatus) => {
    await api.patch(`/admin-panel/papers/${id}/`, { status: newStatus });
    loadData();
  };

  const deletePaper = async (id) => {
    if (!window.confirm('Delete this research paper permanently?')) return;
    await api.delete(`/admin-panel/papers/${id}/`);
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Research Papers Management</h1>
          <p className="text-xs text-slate-400">Upload PDF manuscripts, manage drafts, and publish directly to the public Research Hub.</p>
        </div>
        <button
          onClick={openNewModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus size={16} /> Upload Research Paper
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, author, DOI, keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadData()}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#07131F] border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          {['all', 'published', 'draft', 'archived'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                statusFilter === st ? 'bg-[#168C91] text-white' : 'bg-[#07131F] text-slate-400 border border-white/10 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
          <button onClick={loadData} className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer">
            Search
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0B1C2D] border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#07131F] text-slate-400 uppercase font-mono border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Paper Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Metrics</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading papers...</td></tr>
              ) : papers.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No research papers found.</td></tr>
              ) : papers.map(p => (
                <tr key={p.id} className="hover:bg-white/5">
                  <td className="px-4 py-3.5 max-w-md">
                    <div className="font-semibold text-white">{p.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {p.authors} · {p.year} {p.doi && `· DOI: ${p.doi}`}
                    </div>
                    {p.pdf_file && (
                      <a href={resolveBackendUrl(p.pdf_file)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-cyan-300 mt-1 hover:underline">
                        <FileText size={11} /> PDF Attached
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-300">{p.category_name}</td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                      p.status === 'published' ? 'bg-emerald-500/15 text-emerald-300' :
                      p.status === 'draft' ? 'bg-amber-500/15 text-amber-300' :
                      'bg-slate-500/20 text-slate-300'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-400">
                    <span className="inline-flex items-center gap-1"><Eye size={12} /> {p.view_count ?? 0}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                    {p.status !== 'published' ? (
                      <button onClick={() => changeStatus(p.id, 'published')} className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 cursor-pointer">
                        Publish
                      </button>
                    ) : (
                      <button onClick={() => changeStatus(p.id, 'draft')} className="px-2.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 cursor-pointer">
                        Unpublish
                      </button>
                    )}
                    <button onClick={() => changeStatus(p.id, 'archived')} title="Archive" className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer">
                      <Archive size={13} />
                    </button>
                    <button onClick={() => openEditModal(p)} title="Edit" className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-cyan-300 cursor-pointer">
                      <Edit3 size={13} />
                    </button>
                    <button onClick={() => deletePaper(p.id)} title="Delete" className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer">
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-2xl w-full p-6 my-8 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">{editingId ? 'Edit Research Paper' : 'Upload New Research Paper'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <form onSubmit={(e) => handleSubmit(e)} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Title *</label>
                <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Reading Level</label>
                  <select value={form.reading_level} onChange={e => setForm({ ...form, reading_level: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    <option value="beginner">Introductory / Beginner</option>
                    <option value="intermediate">Intermediate / Undergraduate</option>
                    <option value="expert">Expert / Peer-Reviewed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Authors *</label>
                  <input required value={form.authors} onChange={e => setForm({ ...form, authors: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Institution</label>
                  <input value={form.institution} onChange={e => setForm({ ...form, institution: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">DOI</label>
                  <input value={form.doi} onChange={e => setForm({ ...form, doi: e.target.value })} placeholder="10.1038/..." className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Publication Year</label>
                  <input type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Publication Date</label>
                  <input type="date" value={form.publication_date} onChange={e => setForm({ ...form, publication_date: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Keywords (comma-separated)</label>
                <input value={form.keywords} onChange={e => setForm({ ...form, keywords: e.target.value })} placeholder="Arctic, Sea Ice, Altimetry" className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Scientific Abstract *</label>
                <textarea rows={3} required value={form.abstract} onChange={e => setForm({ ...form, abstract: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Plain-Language Summary</label>
                <textarea rows={2} value={form.plain_summary} onChange={e => setForm({ ...form, plain_summary: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Manuscript PDF</label>
                  <input type="file" accept=".pdf" onChange={e => setPdfFile(e.target.files[0])} className="w-full text-slate-300" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cover Image</label>
                  <input type="file" accept="image/*" onChange={e => setCoverFile(e.target.files[0])} className="w-full text-slate-300" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_feat" checked={form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} />
                <label htmlFor="is_feat" className="text-slate-300">Feature on Homepage & Research Hub</label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => handleSubmit(null, 'draft')} disabled={saving} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold cursor-pointer">
                  Save Draft
                </button>
                <button type="button" onClick={() => handleSubmit(null, 'published')} disabled={saving} className="px-4 py-2 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold cursor-pointer">
                  {saving ? 'Saving...' : 'Publish Paper'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
