import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts';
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

  useEffect(() => {
    api.get('/climate/overview/')
      .then(res => setOverview(res.data))
      .catch(() => {});

    api.get('/climate/sources/')
      .then(res => setSources(res.data))
      .catch(() => {});
  }, []);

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

  const regionDescriptions = {
    global: 'Global annual surface temperature anomaly relative to the 1951–1980 baseline (°C).',
    arctic: 'Arctic Circle (64°N–90°N) warming — showing polar amplification warming ~2–3× faster than the global mean.',
    antarctic: 'Antarctic zone (90°S–64°S) surface temperature departure relative to 1951–1980 (°C).',
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#102A43]">Cryosphere & Climate Intelligence</h1>
        <p className="text-sm text-[#627D98] mt-1">
          Observed sea ice extents and surface temperature anomalies sourced from NASA GISS, NASA Earthdata, Copernicus CDS, and NSIDC.
        </p>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
          <div className="text-xs text-[#627D98] uppercase font-semibold">Arctic Ice Extent</div>
          <div className="text-3xl font-bold font-mono text-[#102A43] mt-2">
            {overview?.arctic_ice?.extent != null ? `${Number(overview.arctic_ice.extent).toFixed(2)}M km²` : 'Unavailable'}
          </div>
          <p className="text-xs text-[#E12D39] font-medium mt-1">
            {overview?.arctic_ice?.anomaly != null ? `${overview.arctic_ice.anomaly}% anomaly` : 'No verified anomaly available'} · {overview?.arctic_ice?.date || 'No observation date'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
          <div className="text-xs text-[#627D98] uppercase font-semibold">Antarctic Ice Extent</div>
          <div className="text-3xl font-bold font-mono text-[#102A43] mt-2">
            {overview?.antarctic_ice?.extent != null ? `${Number(overview.antarctic_ice.extent).toFixed(2)}M km²` : 'Unavailable'}
          </div>
          <p className="text-xs text-[#E12D39] font-medium mt-1">
            {overview?.antarctic_ice?.anomaly != null ? `${overview.antarctic_ice.anomaly}% anomaly` : 'No verified anomaly available'} · {overview?.antarctic_ice?.date || 'No observation date'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
          <div className="text-xs text-[#627D98] uppercase font-semibold">Global Temp Anomaly</div>
          <div className="text-3xl font-bold font-mono text-[#102A43] mt-2">
            {overview?.temperature?.anomaly != null ? `${overview.temperature.anomaly > 0 ? '+' : ''}${overview.temperature.anomaly}°C` : 'Unavailable'}
          </div>
          <p className="text-xs text-[#627D98] font-medium mt-1">
            {overview?.temperature?.year ? `${overview.temperature.year} · ${overview.temperature.source || 'NASA GISS GISTEMP v4'}` : 'No verified temperature reading available'}
          </p>
        </div>
      </div>

      {/* Main Sea Ice Chart */}
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#102A43]">Daily Sea Ice Extent Monitor</h2>
            <p className="text-xs text-[#627D98]">Million square kilometers derived from multichannel microwave radiometry</p>
          </div>
          <div className="inline-flex rounded-lg border border-[#D9E2EC] p-1 bg-slate-50">
            <button
              onClick={() => setHemisphere('north')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                hemisphere === 'north'
                  ? 'bg-[#168C91] text-white shadow-sm'
                  : 'text-[#627D98] hover:text-[#102A43]'
              }`}
            >
              Arctic (North)
            </button>
            <button
              onClick={() => setHemisphere('south')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                hemisphere === 'south'
                  ? 'bg-[#168C91] text-white shadow-sm'
                  : 'text-[#627D98] hover:text-[#102A43]'
              }`}
            >
              Antarctic (South)
            </button>
          </div>
        </div>

        <div className="h-80 w-full">
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm text-[#627D98]">Loading telemetry series...</div>
          ) : seaIceData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-[#627D98]">No stored observations are available for this region.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={seaIceData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFF3" />
                <XAxis dataKey="date" stroke="#627D98" fontSize={11} />
                <YAxis stroke="#627D98" fontSize={11} domain={['auto', 'auto']} unit="M" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#102A43', color: '#fff', borderRadius: '8px', border: 'none' }}
                  labelStyle={{ color: '#B9E6F2', fontWeight: 'bold' }}
                />
                <Line
                  type="monotone"
                  dataKey="extent_million_sq_km"
                  name="Ice Extent (M km²)"
                  stroke="#168C91"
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
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#102A43] mb-1">Surface Temperature Anomalies</h2>
            <p className="text-xs text-[#627D98]">{regionDescriptions[tempRegion]}</p>
          </div>
          <div className="inline-flex rounded-lg border border-[#D9E2EC] p-1 bg-slate-50">
            {[
              { key: 'global', label: 'Global' },
              { key: 'arctic', label: 'Arctic (64°N+)' },
              { key: 'antarctic', label: 'Antarctic (64°S+)' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setTempRegion(tab.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  tempRegion === tab.key
                    ? 'bg-[#102A43] text-white shadow-sm'
                    : 'text-[#627D98] hover:text-[#102A43]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          {tempLoading ? (
            <div className="h-full flex items-center justify-center text-sm text-[#627D98]">Loading temperature anomaly records...</div>
          ) : tempData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-[#627D98]">No verified temperature anomaly observations are available for this region.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tempData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFF3" />
                <XAxis dataKey="year" stroke="#627D98" fontSize={11} />
                <YAxis stroke="#627D98" fontSize={11} unit="°C" domain={['auto', 'auto']} />
                <ReferenceLine y={0} stroke="#627D98" strokeDasharray="4 4" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#102A43', color: '#fff', borderRadius: '8px', border: 'none' }}
                  labelStyle={{ color: '#B9E6F2', fontWeight: 'bold' }}
                  formatter={(val) => [`${val > 0 ? '+' : ''}${val}°C`, 'Temp Anomaly']}
                />
                <Line
                  type="monotone"
                  dataKey="anomaly_celsius"
                  name="Temp Anomaly (°C)"
                  stroke="#E12D39"
                  strokeWidth={2.5}
                  dot={{ r: 2 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-[#E8EFF3] flex flex-wrap justify-between gap-2 text-xs text-[#627D98]">
          <span>Source: NASA Goddard Institute for Space Studies (GISTEMP v4) · Baseline: 1951–1980</span>
          <span className="font-mono">{tempData.length} annual observations</span>
        </div>
      </div>

      {/* Data Sources Status */}
      {sources.length > 0 && (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm">
          <h3 className="text-sm font-bold text-[#102A43] mb-3">Verified Data Feeds</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {sources.map(src => (
              <div key={src.id} className="p-3 rounded-lg bg-[#F5F8FA] border border-[#D9E2EC] text-xs">
                <div className="font-semibold text-[#102A43]">{src.dataset_name}</div>
                <div className="text-[#627D98] mt-0.5">{src.provider}</div>
                <div className="text-[#27AB83] font-mono mt-1">{src.status} ({src.record_count} records)</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
