import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, ScatterChart, Scatter,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import {
  FlaskConical, Upload, Download, Play, Save, Trash2, Table, BarChart3, Lock, Database
} from 'lucide-react';
import api from '../api/client';

const COLORS = ['#38BDF8', '#2DD4BF', '#FBBF24', '#FB7185', '#A78BFA'];

export default function ClimateDataLab() {
  const { user } = useAuth();
  const [uploads, setUploads] = useState([]);
  const [savedAnalyses, setSavedAnalyses] = useState([]);
  const [activeUpload, setActiveUpload] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showTable, setShowTable] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const [config, setConfig] = useState({
    chart_type: 'line',
    x_col: '',
    y_cols: [],
    aggregation: 'raw',
    missing_mode: 'drop',
    unit_conversion: 'none',
    date_from: '',
    date_to: '',
    calc_anomaly: false,
    baseline_start: '',
    baseline_end: '',
  });

  const chartBoxRef = useRef(null);

  const loadLibrary = () => {
    if (!user) return;
    api.get('/climate-lab/datasets/').then(r => setUploads(r.data)).catch(() => {});
    api.get('/climate-lab/analyses/').then(r => setSavedAnalyses(r.data)).catch(() => {});
  };

  useEffect(() => { loadLibrary(); }, [user]);

  const _applyUploadData = (upload, rows) => {
    setActiveUpload(upload);
    setPreviewRows(rows || []);
    setAnalysisResult(null);
    const cols = upload.columns_metadata || [];
    const timeCol = cols.find(c => c.role === 'time')?.name || cols[0]?.name || '';
    const numCols = cols.filter(c => c.is_numeric && c.name !== timeCol);
    const preferredY =
      cols.find(c => c.role === 'sea_ice')?.name ||
      cols.find(c => c.role === 'temperature')?.name ||
      numCols[0]?.name || '';
    setConfig({
      chart_type: 'line',
      x_col: timeCol,
      y_cols: preferredY ? [preferredY] : [],
      aggregation: 'raw',
      missing_mode: 'drop',
      unit_conversion: 'none',
      date_from: '',
      date_to: '',
      calc_anomaly: false,
      baseline_start: '',
      baseline_end: '',
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      const res = await api.post('/climate-lab/upload/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      _applyUploadData(res.data.upload, res.data.preview_rows);
      loadLibrary();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleLoadSample = async (sampleKey) => {
    setErrorMsg('');
    setUploading(true);
    try {
      const res = await api.post('/climate-lab/load-sample/', { sample: sampleKey });
      _applyUploadData(res.data.upload, res.data.preview_rows);
      loadLibrary();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not load sample dataset.');
    } finally {
      setUploading(false);
    }
  };

  const selectUpload = async (uploadId) => {
    const res = await api.get(`/climate-lab/datasets/${uploadId}/`);
    _applyUploadData(res.data.upload, res.data.preview_rows);
  };

  const deleteUpload = async (uploadId) => {
    await api.delete(`/climate-lab/datasets/${uploadId}/`);
    if (activeUpload?.id === uploadId) {
      setActiveUpload(null);
      setAnalysisResult(null);
    }
    loadLibrary();
  };

  const runAnalysis = async (customConfig = null, uploadOverride = null) => {
    const target = uploadOverride || activeUpload;
    const cfg = customConfig || config;
    if (!target) return;
    setAnalyzing(true);
    setErrorMsg('');
    try {
      const res = await api.post(`/climate-lab/datasets/${target.id}/analyze/`, cfg);
      setAnalysisResult(res.data);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleYCol = (colName) => {
    setConfig(prev => {
      const exists = prev.y_cols.includes(colName);
      const next = exists ? prev.y_cols.filter(c => c !== colName) : [...prev.y_cols, colName];
      return { ...prev, y_cols: next };
    });
  };

  const handleSaveAnalysis = async () => {
    if (!activeUpload || !analysisResult) return;
    const title = prompt('Enter a title for this saved analysis:', `${activeUpload.title} — ${config.y_cols.join(', ')}`);
    if (!title) return;
    await api.post('/climate-lab/analyses/', {
      upload_id: activeUpload.id,
      title,
      chart_type: config.chart_type,
      config,
      summary_stats: analysisResult.stats || {},
    });
    loadLibrary();
    alert('Analysis saved to your account!');
  };

  const reopenSaved = async (saved) => {
    const res = await api.get(`/climate-lab/datasets/${saved.upload}/`);
    setActiveUpload(res.data.upload);
    setPreviewRows(res.data.preview_rows || []);
    setConfig(saved.config);
    await runAnalysis(saved.config, res.data.upload);
  };

  const downloadPNG = () => {
    const svg = chartBoxRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = svg.clientWidth * 2 || 1600;
      canvas.height = svg.clientHeight * 2 || 800;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0B1C2D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.download = `${activeUpload?.title || 'climate_chart'}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const downloadCSV = () => {
    if (!analysisResult?.csv_export) return;
    const blob = new Blob([analysisResult.csv_export], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeUpload?.title || 'processed_data'}_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="bg-[#0B1C2D] border border-cyan-500/25 rounded-2xl p-10 space-y-4">
          <Lock size={34} className="text-cyan-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Climate Data Lab — Authentication Required</h1>
          <p className="text-sm text-slate-300">
            Uploaded climate datasets and saved analyses are stored privately under your researcher account so other users cannot access your files.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link to="/login" className="px-6 py-2.5 rounded-lg bg-[#168C91] text-white text-sm font-semibold no-underline">Sign In</Link>
            <Link to="/register" className="px-6 py-2.5 rounded-lg bg-white/10 text-white text-sm font-semibold no-underline">Create Account</Link>
          </div>
        </div>
      </div>
    );
  }

  const colsMeta = activeUpload?.columns_metadata || [];
  const yColsToPlot = analysisResult?.y_cols || [];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Interactive Scientific Workbench</span>
          <h1 className="text-3xl font-bold text-white mt-1 flex items-center gap-2.5">
            <FlaskConical size={28} className="text-cyan-400" />
            Climate Data Lab
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload CSV, XLSX, or NetCDF (.nc) datasets, inspect multi-header files, compute anomalies & trends, and export publication charts.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer shadow-lg">
          <Upload size={15} /> {uploading ? 'Parsing File...' : 'Upload Dataset (CSV / XLSX / NC)'}
          <input type="file" accept=".csv,.txt,.xlsx,.nc,.netcdf" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {/* Direct Official Sample Loaders */}
      <div className="bg-[#0B1C2D] border border-cyan-500/20 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-300">
          <strong className="text-cyan-300 font-mono uppercase">One-Click Real Sample Verification:</strong> Test parser with live NSIDC & NASA GISTEMP datasets
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => handleLoadSample('nsidc_arctic')} disabled={uploading} className="px-3 py-1.5 rounded-lg bg-[#07131F] hover:border-cyan-400 border border-white/15 text-xs text-cyan-300 font-mono cursor-pointer">
            NSIDC Arctic Sea Ice v4
          </button>
          <button onClick={() => handleLoadSample('nsidc_antarctic')} disabled={uploading} className="px-3 py-1.5 rounded-lg bg-[#07131F] hover:border-cyan-400 border border-white/15 text-xs text-teal-300 font-mono cursor-pointer">
            NSIDC Antarctic Sea Ice v4
          </button>
          <button onClick={() => handleLoadSample('nasa_gistemp')} disabled={uploading} className="px-3 py-1.5 rounded-lg bg-[#07131F] hover:border-cyan-400 border border-white/15 text-xs text-amber-300 font-mono cursor-pointer">
            NASA GISTEMP v4 CSV
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">{errorMsg}</div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: My Uploads & Saved Analyses */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Database size={14} /> My Uploaded Datasets ({uploads.length})
            </h2>
            {uploads.length === 0 ? (
              <p className="text-xs text-slate-400">Upload a CSV/XLSX/NetCDF file or load a real sample above.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {uploads.map(u => (
                  <div
                    key={u.id}
                    className={`p-2.5 rounded-lg border text-xs flex items-start justify-between gap-2 cursor-pointer ${
                      activeUpload?.id === u.id ? 'bg-cyan-500/15 border-cyan-400/50' : 'bg-[#07131F] border-white/10 hover:border-white/25'
                    }`}
                    onClick={() => selectUpload(u.id)}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{u.title}</div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {u.file_format.toUpperCase()} · {u.row_count} rows × {u.col_count} cols
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteUpload(u.id); }}
                      className="text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-emerald-400">Saved Analyses ({savedAnalyses.length})</h2>
            {savedAnalyses.length === 0 ? (
              <p className="text-xs text-slate-400">Save any generated graph to reopen it later.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {savedAnalyses.map(s => (
                  <button
                    key={s.id}
                    onClick={() => reopenSaved(s)}
                    className="w-full text-left p-2.5 rounded-lg bg-[#07131F] border border-white/10 hover:border-emerald-400/40 text-xs cursor-pointer"
                  >
                    <div className="font-semibold text-white truncate">{s.title}</div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">{s.chart_type} · {s.upload_title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Main Workbench */}
        <div className="lg:col-span-9 space-y-6">
          {!activeUpload ? (
            <div className="bg-[#0B1C2D] border border-white/10 rounded-2xl p-12 text-center space-y-3">
              <BarChart3 size={36} className="text-cyan-400 mx-auto" />
              <h2 className="text-lg font-bold text-white">Select or Upload a Dataset to Begin Analysis</h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                Supports standard CSV, multi-header NSIDC / NASA GISTEMP CSVs, Excel (.xlsx), and NetCDF (.nc) scientific arrays.
              </p>
            </div>
          ) : (
            <>
              {/* Dataset Summary Banner */}
              <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                      {activeUpload.file_format} · {activeUpload.detected_preset}
                    </span>
                    <h2 className="text-lg font-bold text-white mt-1">{activeUpload.title}</h2>
                    <p className="text-xs font-mono text-slate-400">
                      {activeUpload.row_count} rows · {activeUpload.col_count} variables · {(activeUpload.file_size_bytes / 1024).toFixed(1)} KB
                      {activeUpload.date_range_start && ` · Span: ${activeUpload.date_range_start} to ${activeUpload.date_range_end}`}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowTable(!showTable)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07131F] border border-white/15 text-xs text-cyan-300 cursor-pointer"
                  >
                    <Table size={14} /> {showTable ? 'Hide Preview Table' : 'Preview Data Rows (20)'}
                  </button>
                </div>

                {/* Auto-detected columns badges */}
                <div className="flex flex-wrap gap-1.5">
                  {colsMeta.map((c, idx) => (
                    <span key={idx} className="px-2 py-1 rounded bg-[#07131F] border border-white/10 text-[10px] font-mono text-slate-300">
                      {c.name} <span className="text-cyan-400">({c.role})</span> {c.missing > 0 && <span className="text-amber-300">[{c.missing} NA]</span>}
                    </span>
                  ))}
                </div>

                {showTable && previewRows.length > 0 && (
                  <div className="overflow-x-auto max-h-64 border border-white/10 rounded-lg">
                    <table className="w-full text-left text-[11px] font-mono">
                      <thead className="bg-[#07131F] text-cyan-300 sticky top-0">
                        <tr>
                          {Object.keys(previewRows[0]).map(k => <th key={k} className="px-3 py-2 border-b border-white/10">{k}</th>)}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {previewRows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-white/5">
                            {Object.values(row).map((v, cIdx) => (
                              <td key={cIdx} className="px-3 py-1.5 text-slate-300 whitespace-nowrap">{v === null ? 'NA' : String(v)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Graph Configuration Panel */}
              <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-4 text-xs">
                <h3 className="text-sm font-bold text-white">Configure Visualization & Statistical Processing</h3>

                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">Chart Type</label>
                    <select value={config.chart_type} onChange={e => setConfig({ ...config, chart_type: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                      <option value="line">Line Chart</option>
                      <option value="area">Area Chart</option>
                      <option value="bar">Bar Chart</option>
                      <option value="scatter">Scatter Plot</option>
                      <option value="comparison">Multi-Variable Comparison</option>
                      <option value="histogram">Distribution Histogram</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">X-Axis (Time / Independent)</label>
                    <select value={config.x_col} onChange={e => setConfig({ ...config, x_col: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                      {colsMeta.map(c => <option key={c.name} value={c.name}>{c.name} ({c.role})</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">Temporal Aggregation</label>
                    <select value={config.aggregation} onChange={e => setConfig({ ...config, aggregation: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                      <option value="raw">Raw Resolution</option>
                      <option value="monthly">Monthly Mean</option>
                      <option value="yearly">Annual Mean</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">Missing Values</label>
                    <select value={config.missing_mode} onChange={e => setConfig({ ...config, missing_mode: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-white">
                      <option value="drop">Drop Missing Rows</option>
                      <option value="interpolate">Linear Interpolation</option>
                      <option value="zero">Fill with 0</option>
                    </select>
                  </div>
                </div>

                {/* Multi-Y Variable Selector */}
                <div>
                  <label className="block font-mono text-slate-400 uppercase mb-1.5">Select Y-Axis Variables (Multi-select for comparison)</label>
                  <div className="flex flex-wrap gap-2">
                    {colsMeta.filter(c => c.is_numeric).map(c => {
                      const active = config.y_cols.includes(c.name);
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => toggleYCol(c.name)}
                          className={`px-3 py-1.5 rounded-lg font-mono cursor-pointer transition-colors ${
                            active ? 'bg-[#168C91] text-white' : 'bg-[#07131F] border border-white/15 text-slate-300 hover:text-white'
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Date Filter, Unit Conversion & Anomalies */}
                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-white/10">
                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">Start Date / Year</label>
                    <input type="text" placeholder="e.g. 2000-01-01 or 1980" value={config.date_from} onChange={e => setConfig({ ...config, date_from: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">End Date / Year</label>
                    <input type="text" placeholder="e.g. 2025-12-31 or 2025" value={config.date_to} onChange={e => setConfig({ ...config, date_to: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                  <div>
                    <label className="block font-mono text-slate-400 uppercase mb-1">Unit Conversion</label>
                    <select value={config.unit_conversion} onChange={e => setConfig({ ...config, unit_conversion: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-[#07131F] border border-white/15 text-white">
                      <option value="none">Native Units</option>
                      <option value="c_to_f">°C → °F</option>
                      <option value="f_to_c">°F → °C</option>
                      <option value="k_to_c">Kelvin → °C</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 text-slate-200 cursor-pointer pb-1.5">
                      <input type="checkbox" checked={config.calc_anomaly} onChange={e => setConfig({ ...config, calc_anomaly: e.target.checked })} />
                      Compute Anomalies (vs Baseline)
                    </label>
                  </div>
                </div>

                {config.calc_anomaly && (
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Baseline Start (e.g. 1981)" value={config.baseline_start} onChange={e => setConfig({ ...config, baseline_start: e.target.value })} className="px-3 py-1.5 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                    <input placeholder="Baseline End (e.g. 2010)" value={config.baseline_end} onChange={e => setConfig({ ...config, baseline_end: e.target.value })} className="px-3 py-1.5 rounded-lg bg-[#07131F] border border-white/15 text-white" />
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => runAnalysis()}
                    disabled={analyzing || config.y_cols.length === 0}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Play size={14} /> {analyzing ? 'Computing...' : 'Generate Scientific Graph'}
                  </button>
                </div>
              </div>

              {/* Rendered Chart & Statistics Output */}
              {analysisResult && (
                <div className="bg-[#0B1C2D] border border-cyan-500/25 rounded-xl p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {activeUpload.title} — {yColsToPlot.join(', ')}
                      </h3>
                      <p className="text-xs font-mono text-slate-400">
                        {analysisResult.plotted_points} plotted points ({analysisResult.total_points} filtered observations)
                        {analysisResult.anomaly_note && ` · ${analysisResult.anomaly_note}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <button onClick={downloadPNG} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white cursor-pointer">
                        <Download size={13} /> PNG
                      </button>
                      <button onClick={downloadCSV} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white cursor-pointer">
                        <Download size={13} /> CSV
                      </button>
                      <button onClick={handleSaveAnalysis} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 font-semibold cursor-pointer">
                        <Save size={13} /> Save Analysis
                      </button>
                    </div>
                  </div>

                  <div ref={chartBoxRef} className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {analysisResult.chart_type === 'bar' || analysisResult.chart_type === 'histogram' ? (
                        <BarChart data={analysisResult.series}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey={analysisResult.x_col} stroke="#94a3b8" fontSize={11} />
                          <YAxis stroke="#94a3b8" fontSize={11} />
                          <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                          <Legend />
                          {yColsToPlot.map((yc, idx) => <Bar key={yc} dataKey={yc} fill={COLORS[idx % COLORS.length]} />)}
                        </BarChart>
                      ) : analysisResult.chart_type === 'area' ? (
                        <AreaChart data={analysisResult.series}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey={analysisResult.x_col} stroke="#94a3b8" fontSize={11} />
                          <YAxis stroke="#94a3b8" fontSize={11} domain={['auto', 'auto']} />
                          <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                          <Legend />
                          {yColsToPlot.map((yc, idx) => <Area key={yc} type="monotone" dataKey={yc} stroke={COLORS[idx % COLORS.length]} fill={COLORS[idx % COLORS.length]} fillOpacity={0.2} />)}
                        </AreaChart>
                      ) : analysisResult.chart_type === 'scatter' ? (
                        <ScatterChart>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey={analysisResult.x_col} name={analysisResult.x_col} stroke="#94a3b8" fontSize={11} />
                          <YAxis dataKey={yColsToPlot[0]} name={yColsToPlot[0]} stroke="#94a3b8" fontSize={11} />
                          <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                          <Scatter name={yColsToPlot[0]} data={analysisResult.series} fill="#38BDF8" />
                        </ScatterChart>
                      ) : (
                        <LineChart data={analysisResult.series}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey={analysisResult.x_col} stroke="#94a3b8" fontSize={11} />
                          <YAxis stroke="#94a3b8" fontSize={11} domain={['auto', 'auto']} />
                          <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                          <Legend />
                          {yColsToPlot.map((yc, idx) => <Line key={yc} type="monotone" dataKey={yc} stroke={COLORS[idx % COLORS.length]} strokeWidth={2} dot={false} />)}
                        </LineChart>
                      )}
                    </ResponsiveContainer>
                  </div>

                  {/* Descriptive Statistics */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-white/10">
                    {Object.entries(analysisResult.stats || {}).map(([col, st]) => (
                      <div key={col} className="p-3.5 rounded-xl bg-[#07131F] border border-white/10 text-xs font-mono space-y-1">
                        <div className="font-bold text-cyan-300">{col}</div>
                        <div className="flex justify-between"><span className="text-slate-400">Mean:</span><span>{st.mean}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Min / Max:</span><span>{st.min} / {st.max}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Trend:</span><span className="text-emerald-300">{st.direction} ({st.trend_slope_per_step}/step)</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
