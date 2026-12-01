import { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import api from '../api/client';

export default function ClimateDashboard() {
  const [hemisphere, setHemisphere] = useState('north');
  const [tempRegion, setTempRegion] = useState('global');
  const [seaIceData, setSeaIceData] = useState([]);
  const [tempData, setTempData] = useState([]);
  const [overview, setOverview] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tempLoading, setTempLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHeaderData = useCallback((bypassCache = false) => {
    const q = bypassCache ? '?refresh=1' : '';
    api.get(`/climate/overview/${q}`).then(res => setOverview(res.data)).catch(() => {});
    api.get('/climate/sources/').then(res => setSources(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    loadHeaderData(false);
  }, [loadHeaderData]);

  useEffect(() => {
    setTempLoading(true);
    api.get(`/climate/temperature/?region=${tempRegion}`)
      .then(res => setTempData(res.data.readings || []))
      .catch(() => setTempData([]))
      .finally(() => setTempLoading(false));
  }, [tempRegion]);

  useEffect(() => {
    setLoading(true);
    api.get(`/climate/sea-ice/?hemisphere=${hemisphere}`)
      .then(res => setSeaIceData(res.data.readings || []))
      .catch(() => setSeaIceData([]))
      .finally(() => setLoading(false));
  }, [hemisphere]);

  const handleRefreshTelemetry = async () => {
    setRefreshing(true);
    try {
      const res = await api.post('/climate/refresh/');
      if (res.data?.overview) setOverview(res.data.overview);
      const [iceRes, tempRes, srcRes] = await Promise.all([
        api.get(`/climate/sea-ice/?hemisphere=${hemisphere}`),
        api.get(`/climate/temperature/?region=${tempRegion}`),
        api.get('/climate/sources/'),
      ]);
      setSeaIceData(iceRes.data?.readings || []);
      setTempData(tempRes.data?.readings || []);
      setSources(srcRes.data || []);
    } catch {
      loadHeaderData(true);
    } finally {
      setRefreshing(false);
    }
  };

  const regionDescriptions = {
    global: 'Global annual surface temperature anomaly relative to the 1951–1980 baseline (°C).',
    arctic: 'Arctic Circle (64°N–90°N) warming — showing polar amplification warming ~2–3× faster than the global mean.',
    antarctic: 'Antarctic zone (90°S–64°S) surface temperature departure relative to 1951–1980 (°C).',
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Cryosphere Telemetry</span>
          <h1 className="text-3xl font-bold text-white mt-1">Cryosphere & Climate Intelligence</h1>
          <p className="text-sm text-slate-400 mt-1">
            Observed sea-ice extents and surface temperature anomalies sourced from NASA GISS, NASA Earthdata, Copernicus CDS, and NSIDC.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefreshTelemetry}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors shrink-0"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Syncing Live Feeds...' : 'Refresh Telemetry'}
        </button>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0B1C2D] p-6 rounded-xl border border-white/10">
          <div className="text-xs font-mono text-slate-400 uppercase font-semibold">Arctic Ice Extent</div>
          <div className="text-3xl font-bold font-mono text-white mt-2">
            {overview?.arctic_ice?.extent != null ? `${Number(overview.arctic_ice.extent).toFixed(2)}M km²` : 'Unavailable'}
          </div>
          <p className="text-xs text-rose-300 font-mono mt-1">
            {overview?.arctic_ice?.anomaly != null ? `${overview.arctic_ice.anomaly}% anomaly` : 'No anomaly'} · {overview?.arctic_ice?.date || '—'}
          </p>
        </div>

        <div className="bg-[#0B1C2D] p-6 rounded-xl border border-white/10">
          <div className="text-xs font-mono text-slate-400 uppercase font-semibold">Antarctic Ice Extent</div>
          <div className="text-3xl font-bold font-mono text-white mt-2">
            {overview?.antarctic_ice?.extent != null ? `${Number(overview.antarctic_ice.extent).toFixed(2)}M km²` : 'Unavailable'}
          </div>
          <p className="text-xs text-rose-300 font-mono mt-1">
            {overview?.antarctic_ice?.anomaly != null ? `${overview.antarctic_ice.anomaly}% anomaly` : 'No anomaly'} · {overview?.antarctic_ice?.date || '—'}
          </p>
        </div>

        <div className="bg-[#0B1C2D] p-6 rounded-xl border border-white/10">
          <div className="text-xs font-mono text-slate-400 uppercase font-semibold">Global Temp Anomaly</div>
          <div className="text-3xl font-bold font-mono text-white mt-2">
            {overview?.temperature?.anomaly != null ? `${overview.temperature.anomaly > 0 ? '+' : ''}${overview.temperature.anomaly}°C` : 'Unavailable'}
          </div>
          <p className="text-xs text-cyan-300 font-mono mt-1">
            {overview?.temperature?.year ? `${overview.temperature.year} · ${overview.temperature.source || 'NASA GISS GISTEMP v4'}` : 'Unavailable'}
          </p>
        </div>
      </div>

      {/* Main Sea Ice Chart */}
      <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white">Daily Sea Ice Extent Monitor</h2>
            <p className="text-xs text-slate-400">Million square kilometers derived from multichannel microwave radiometry</p>
          </div>
          <div className="inline-flex rounded-lg border border-white/10 p-1 bg-[#07131F]">
            <button
              onClick={() => setHemisphere('north')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                hemisphere === 'north' ? 'bg-[#168C91] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Arctic (North)
            </button>
            <button
              onClick={() => setHemisphere('south')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                hemisphere === 'south' ? 'bg-[#168C91] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Antarctic (South)
            </button>
          </div>
        </div>

        <div className="h-80 w-full">
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">Loading telemetry series...</div>
          ) : seaIceData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">No stored observations available.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={seaIceData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={['auto', 'auto']} unit="M" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#07131F', color: '#fff', borderRadius: '8px', border: '1px solid rgba(56,189,248,0.3)' }}
                  labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                />
                <Line
                  type="monotone"
                  dataKey="extent_million_sq_km"
                  name="Ice Extent (M km²)"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  dot={{ r: 2 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Temperature Trend Section */}
      <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white mb-1">Surface Temperature Anomalies</h2>
            <p className="text-xs text-slate-400">{regionDescriptions[tempRegion]}</p>
          </div>
          <div className="inline-flex rounded-lg border border-white/10 p-1 bg-[#07131F]">
            {[
              { key: 'global', label: 'Global' },
              { key: 'arctic', label: 'Arctic (64°N+)' },
              { key: 'antarctic', label: 'Antarctic (64°S+)' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setTempRegion(tab.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  tempRegion === tab.key ? 'bg-[#168C91] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          {tempLoading ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">Loading temperature anomaly records...</div>
          ) : tempData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">No verified temperature anomaly observations available.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tempData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="°C" domain={['auto', 'auto']} />
                <ReferenceLine y={0} stroke="#64748b" strokeDasharray="4 4" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#07131F', color: '#fff', borderRadius: '8px', border: '1px solid rgba(244,63,94,0.4)' }}
                  labelStyle={{ color: '#fda4af', fontWeight: 'bold' }}
                  formatter={(val) => [`${val > 0 ? '+' : ''}${val}°C`, 'Temp Anomaly']}
                />
                <Line
                  type="monotone"
                  dataKey="anomaly_celsius"
                  name="Temp Anomaly (°C)"
                  stroke="#fb7185"
                  strokeWidth={2.5}
                  dot={{ r: 2 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap justify-between gap-2 text-xs text-slate-400 font-mono">
          <span>Source: NASA GISS (GISTEMP v4) · Baseline: 1951–1980</span>
          <span>{tempData.length} annual observations</span>
        </div>
      </div>

      {/* Data Sources Status */}
      {sources.length > 0 && (
        <div className="bg-[#0B1C2D] rounded-xl border border-white/10 p-6">
          <h3 className="text-sm font-bold text-white mb-3">Verified Data Feeds</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {sources.map(src => (
              <div key={src.id} className="p-3 rounded-lg bg-[#07131F] border border-white/5 text-xs">
                <div className="font-semibold text-white">{src.dataset_name}</div>
                <div className="text-slate-400 mt-0.5">{src.provider}</div>
                <div className="text-emerald-400 font-mono mt-1">{src.status} ({src.record_count} records)</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
