import { useState, useEffect } from 'react';
import { Plus, ExternalLink, Edit3, Trash2, X } from 'lucide-react';
import api from '../../api/client';

const EMPTY_DS = {
  title: '',
  provider: '',
  dataset_type: 'observation',
  description: '',
  variables_available: 'Temperature, Sea Ice Extent',
  geographic_coverage: 'Global / Polar',
  temporal_coverage: '1978 – Present',
  spatial_resolution: '0.25° x 0.25°',
  temporal_resolution: 'Daily / Monthly',
  file_formats: 'CSV, NetCDF',
  license_info: 'Open Scientific Data',
  attribution_text: '',
  official_url: '',
  documentation_url: '',
  sample_download_url: '',
  requires_auth_or_catalogue: false,
  access_procedure: '',
  doi: '',
  is_active: true,
};

export default function AdminClimateDatasets() {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_DS);

  const loadDatasets = () => {
    setLoading(true);
    api.get('/admin-panel/climate-datasets/')
      .then(res => setDatasets(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadDatasets(); }, []);

  const openEdit = (d) => {
    setEditingId(d.id);
    setForm({
      ...d,
      variables_available: (d.variables_available || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.patch(`/admin-panel/climate-datasets/${editingId}/`, form);
    } else {
      await api.post('/admin-panel/climate-datasets/', form);
    }
    setModalOpen(false);
    loadDatasets();
  };

  const toggleActive = async (d) => {
    await api.patch(`/admin-panel/climate-datasets/${d.id}/`, { is_active: !d.is_active });
    loadDatasets();
  };

  const deleteDs = async (id) => {
    if (!window.confirm('Delete this dataset listing?')) return;
    await api.delete(`/admin-panel/climate-datasets/${id}/`);
    loadDatasets();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Climate Dataset Catalogue Management</h1>
          <p className="text-xs text-slate-400">Manage official climate data providers, citations, documentation links, and availability in `/climate-data-library`.</p>
        </div>
        <button
          onClick={() => { setEditingId(null); setForm(EMPTY_DS); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus size={16} /> Add External Dataset
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-xs text-slate-400 py-10 text-center">Loading dataset catalogue...</div>
        ) : datasets.map(ds => (
          <div key={ds.id} className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 uppercase">{ds.type_display}</span>
                <span className={`px-2 py-0.5 rounded-full uppercase ${ds.is_active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-600/40 text-slate-300'}`}>
                  {ds.is_active ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white">{ds.title}</h3>
              <p className="text-xs text-slate-400">{ds.provider} · {ds.spatial_resolution} · {ds.temporal_coverage}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs shrink-0">
              <a href={ds.official_url} target="_blank" rel="noreferrer" className="px-2.5 py-1.5 rounded bg-white/5 text-cyan-300 no-underline inline-flex items-center gap-1">
                <ExternalLink size={12} /> Official Portal
              </a>
              <button onClick={() => toggleActive(ds)} className="px-2.5 py-1.5 rounded bg-emerald-500/15 text-emerald-300 cursor-pointer">
                {ds.is_active ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => openEdit(ds)} className="p-1.5 rounded bg-white/5 text-cyan-300 cursor-pointer"><Edit3 size={13} /></button>
              <button onClick={() => deleteDs(ds.id)} className="p-1.5 rounded bg-red-500/10 text-red-400 cursor-pointer"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-white/15 rounded-2xl max-w-2xl w-full p-6 my-8 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">{editingId ? 'Edit Dataset Catalogue Entry' : 'Add Climate Dataset'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Dataset Title *</label>
                  <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Provider *</label>
                  <input required value={form.provider} onChange={e => setForm({ ...form, provider: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Type</label>
                  <select value={form.dataset_type} onChange={e => setForm({ ...form, dataset_type: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                    <option value="observation">Direct Observation</option>
                    <option value="reanalysis">Reanalysis</option>
                    <option value="seasonal_forecast">Seasonal Forecast</option>
                    <option value="climate_projection">Climate Projection</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Spatial Resolution</label>
                  <input value={form.spatial_resolution} onChange={e => setForm({ ...form, spatial_resolution: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Temporal Coverage</label>
                  <input value={form.temporal_coverage} onChange={e => setForm({ ...form, temporal_coverage: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Official Source URL *</label>
                <input type="url" required value={form.official_url} onChange={e => setForm({ ...form, official_url: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Documentation URL</label>
                  <input type="url" value={form.documentation_url} onChange={e => setForm({ ...form, documentation_url: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Direct Sample URL (if open)</label>
                  <input type="url" value={form.sample_download_url} onChange={e => setForm({ ...form, sample_download_url: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">License & Citation</label>
                <input value={form.license_info} onChange={e => setForm({ ...form, license_info: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description *</label>
                <textarea rows={3} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#168C91] text-white font-semibold cursor-pointer">Save Dataset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
