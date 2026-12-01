import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Database, ExternalLink, Download, BookOpen, Eye, Lock, FlaskConical, X
} from 'lucide-react';
import api from '../api/client';

const TYPE_TABS = [
  { key: 'all', label: 'All Datasets' },
  { key: 'observation', label: 'Direct Observations' },
  { key: 'reanalysis', label: 'Reanalysis' },
  { key: 'seasonal_forecast', label: 'Seasonal Forecasts' },
  { key: 'climate_projection', label: 'Climate Projections' },
];

export default function ClimateDataLibrary() {
  const [datasets, setDatasets] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get(`/climate-datasets/?type=${typeFilter}`)
      .then(res => setDatasets(res.data))
      .catch(() => setDatasets([]))
      .finally(() => setLoading(false));
  }, [typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Authoritative Scientific Data Catalogue</span>
          <h1 className="text-3xl font-bold text-white mt-1">Global Climate Dataset Library</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Curated catalogue distinguishing direct satellite/station observations, historical atmospheric reanalysis, probabilistic seasonal ensemble forecasts, and CMIP6 climate projections.
          </p>
        </div>
        <Link
          to="/climate-data-lab"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold no-underline shrink-0"
        >
          <FlaskConical size={15} /> Open Climate Data Lab
        </Link>
      </div>

      {/* Type Tabs */}
      <div className="flex flex-wrap gap-2">
        {TYPE_TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTypeFilter(t.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              typeFilter === t.key
                ? 'bg-[#168C91] text-white'
                : 'bg-[#0B1C2D] border border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Dataset Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Loading dataset catalogue...</div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {datasets.map(ds => (
            <div key={ds.id} className="bg-[#0B1C2D] border border-white/10 hover:border-cyan-400/40 rounded-2xl p-6 flex flex-col justify-between space-y-5 transition-colors">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                    ds.dataset_type === 'observation' ? 'bg-emerald-500/15 text-emerald-300' :
                    ds.dataset_type === 'reanalysis' ? 'bg-sky-500/15 text-sky-300' :
                    ds.dataset_type === 'seasonal_forecast' ? 'bg-amber-500/15 text-amber-300' :
                    'bg-purple-500/15 text-purple-300'
                  }`}>
                    {ds.type_display}
                  </span>
                  {ds.requires_auth_or_catalogue && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 text-slate-300 text-[10px] font-mono">
                      <Lock size={10} /> Catalogue / Account Access
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold text-white mb-1">{ds.title}</h2>
                <p className="text-xs font-mono text-cyan-300 mb-3">{ds.provider}</p>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">{ds.description}</p>

                <div className="grid grid-cols-2 gap-2.5 bg-[#07131F] p-3.5 rounded-xl border border-white/5 text-[11px] font-mono">
                  <div><span className="text-slate-400 block text-[9px] uppercase">Coverage</span>{ds.geographic_coverage}</div>
                  <div><span className="text-slate-400 block text-[9px] uppercase">Temporal Span</span>{ds.temporal_coverage}</div>
                  <div><span className="text-slate-400 block text-[9px] uppercase">Resolution</span>{ds.spatial_resolution} · {ds.temporal_resolution}</div>
                  <div><span className="text-slate-400 block text-[9px] uppercase">Formats</span>{ds.file_formats}</div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2 text-xs">
                <button
                  onClick={() => setSelected(ds)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold cursor-pointer"
                >
                  <Eye size={13} /> View Dataset
                </button>
                <a
                  href={ds.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-cyan-300 no-underline"
                >
                  <ExternalLink size={13} /> Open Official Source
                </a>
                {!ds.requires_auth_or_catalogue && ds.sample_download_url && (
                  <a
                    href={ds.sample_download_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 no-underline"
                  >
                    <Download size={13} /> Download Sample
                  </a>
                )}
                {ds.documentation_url && (
                  <a
                    href={ds.documentation_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 no-underline"
                  >
                    <BookOpen size={13} /> Docs
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dataset Specification Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B1C2D] border border-cyan-500/30 rounded-2xl max-w-2xl w-full p-6 sm:p-8 my-8 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-start gap-3 pb-3 border-b border-white/10">
              <div>
                <span className="font-mono uppercase text-cyan-300">{selected.type_display}</span>
                <h2 className="text-xl font-bold text-white mt-1">{selected.title}</h2>
                <p className="text-slate-400">{selected.provider}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">{selected.description}</p>

            <div>
              <h4 className="font-mono uppercase text-cyan-400 mb-1.5">Available Variables</h4>
              <div className="flex flex-wrap gap-1.5">
                {(selected.variables_available || []).map((v, i) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-[#07131F] border border-white/10 text-slate-200 font-mono">{v}</span>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 bg-[#07131F] p-4 rounded-xl border border-white/10 font-mono">
              <div><span className="text-slate-400 block">License</span>{selected.license_info}</div>
              <div><span className="text-slate-400 block">DOI</span>{selected.doi || 'N/A'}</div>
              <div><span className="text-slate-400 block">Last Verified</span>{selected.last_verified_date || 'Active'}</div>
              <div><span className="text-slate-400 block">File Formats</span>{selected.file_formats}</div>
            </div>

            <div className="bg-[#07131F] p-4 rounded-xl border border-cyan-500/20">
              <h4 className="font-mono uppercase text-cyan-300 mb-1">Access Procedure</h4>
              <p className="text-slate-300 leading-relaxed">{selected.access_procedure}</p>
            </div>

            {selected.attribution_text && (
              <div className="text-slate-400">
                <strong className="text-slate-200">Required Attribution:</strong> {selected.attribution_text}
              </div>
            )}

            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
              <a href={selected.official_url} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-[#168C91] text-white font-semibold no-underline inline-flex items-center gap-1.5">
                <ExternalLink size={14} /> Go to Official Portal
              </a>
              {selected.sample_download_url && (
                <a href={selected.sample_download_url} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold no-underline inline-flex items-center gap-1.5">
                  <Download size={14} /> Primary Sample CSV
                </a>
              )}
              {selected.secondary_sample_url && (
                <a href={selected.secondary_sample_url} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold no-underline inline-flex items-center gap-1.5">
                  <Download size={14} /> Secondary Sample CSV
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
