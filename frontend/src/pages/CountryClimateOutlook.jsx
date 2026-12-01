import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip as MapTooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine
} from 'recharts';
import {
  Globe2, Download, Thermometer, CloudRain, Compass, ExternalLink, AlertCircle, Search
} from 'lucide-react';
import api, { resolveApiUrl } from '../api/client';

function FlyToCountry({ lat, lon }) {
  const map = useMap();
  useEffect(() => {
    if (lat != null && lon != null) {
      map.flyTo([lat, lon], 4, { duration: 1.2 });
    }
  }, [lat, lon, map]);
  return null;
}

export default function CountryClimateOutlook() {
  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCode, setSelectedCode] = useState('NOR');
  const [selectedSubregion, setSelectedSubregion] = useState(null);
  const [activeTab, setActiveTab] = useState('historical');

  const [historical, setHistorical] = useState(null);
  const [seasonal, setSeasonal] = useState(null);
  const [projections, setProjections] = useState(null);
  const [polarConn, setPolarConn] = useState(null);

  const [scenario, setScenario] = useState('ssp585');
  const [period, setPeriod] = useState('2050s');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/climate-outlook/countries/').then(res => setCountries(res.data)).catch(() => {});
  }, []);

  const currentCountry = countries.find(c => c.iso3 === selectedCode);

  useEffect(() => {
    if (!selectedCode) return;
    setLoading(true);
    const coordsQuery = selectedSubregion ? `?lat=${selectedSubregion.lat}&lon=${selectedSubregion.lon}` : '';
    Promise.all([
      api.get(`/climate-outlook/${selectedCode}/historical/${coordsQuery}`).then(r => setHistorical(r.data)).catch(() => setHistorical(null)),
      api.get(`/climate-outlook/${selectedCode}/seasonal/${coordsQuery}`).then(r => setSeasonal(r.data)).catch(() => setSeasonal(null)),
      api.get(`/climate-outlook/${selectedCode}/polar-connections/`).then(r => setPolarConn(r.data)).catch(() => setPolarConn(null)),
    ]).finally(() => setLoading(false));
  }, [selectedCode, selectedSubregion]);

  useEffect(() => {
    if (!selectedCode) return;
    api.get(`/climate-outlook/${selectedCode}/projections/?scenario=${scenario}&period=${period}`)
      .then(r => setProjections(r.data))
      .catch(() => setProjections(null));
  }, [selectedCode, scenario, period]);

  const filteredCountries = countries.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.iso3.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectCountry = (iso3) => {
    setSelectedCode(iso3);
    setSelectedSubregion(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">National Climate & Cryosphere Synthesis</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">Polar Signals to Global Impacts</h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore how changes in the Arctic and Antarctic connect to climate conditions around the world.
          </p>
        </div>

        <a
          href={resolveApiUrl(`/climate-outlook/${selectedCode}/report/?scenario=${scenario}&period=${period}`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white text-xs font-semibold no-underline shrink-0 shadow-lg"
        >
          <Download size={15} /> Generate Country Climate Report (PDF)
        </a>
      </div>

      {/* Country Selector & Interactive Global Map */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-[#0B1C2D] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Globe2 size={18} className="text-cyan-400" /> Select Target Country
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search country..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={selectedCode}
            onChange={e => handleSelectCountry(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-[#07131F] border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
          >
            {filteredCountries.map(c => (
              <option key={c.iso3} value={c.iso3}>{c.name} ({c.region})</option>
            ))}
          </select>

          {currentCountry?.subregions?.length > 0 && (
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">Optional City / Subregion Grid</label>
              <select
                value={selectedSubregion?.name || ''}
                onChange={e => {
                  const found = currentCountry.subregions.find(s => s.name === e.target.value);
                  setSelectedSubregion(found || null);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#07131F] border border-white/15 text-xs text-white"
              >
                <option value="">National Representative Centroid</option>
                {currentCountry.subregions.map(sr => <option key={sr.name} value={sr.name}>{sr.name}</option>)}
              </select>
            </div>
          )}

          {currentCountry && (
            <div className="p-3.5 rounded-xl bg-[#07131F] border border-white/10 text-xs font-mono space-y-1">
              <div className="text-cyan-300 font-bold">{currentCountry.name} ({currentCountry.iso3})</div>
              <div className="text-slate-400">Region: {currentCountry.region}</div>
              <div className="text-slate-400">Grid Point: {(selectedSubregion?.lat ?? currentCountry.lat).toFixed(2)}°, {(selectedSubregion?.lon ?? currentCountry.lon).toFixed(2)}°</div>
              <div className="text-slate-400">Arctic Nation: {currentCountry.arctic_nation ? 'Yes' : 'No'} · Coastal: {currentCountry.coastal ? 'Yes' : 'Landlocked'}</div>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 h-80 lg:h-auto min-h-[300px] rounded-2xl overflow-hidden border border-white/10">
          <MapContainer center={[currentCountry?.lat || 20, currentCountry?.lon || 0]} zoom={2} className="h-full w-full">
            <FlyToCountry lat={selectedSubregion?.lat ?? currentCountry?.lat} lon={selectedSubregion?.lon ?? currentCountry?.lon} />
            <TileLayer
              attribution="Tiles &copy; Esri"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            />
            {countries.map(c => (
              <CircleMarker
                key={c.iso3}
                center={[c.lat, c.lon]}
                radius={c.iso3 === selectedCode ? 9 : 5}
                pathOptions={{
                  color: c.iso3 === selectedCode ? '#38BDF8' : '#168C91',
                  fillColor: c.iso3 === selectedCode ? '#38BDF8' : '#168C91',
                  fillOpacity: 0.8,
                }}
                eventHandlers={{ click: () => handleSelectCountry(c.iso3) }}
              >
                <MapTooltip>{c.name}</MapTooltip>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Analysis Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { key: 'historical', label: '1. Historical Climate (ERA5)' },
          { key: 'seasonal', label: '2. Seasonal Outlook (Copernicus C3S)' },
          { key: 'projections', label: '3. Long-Term Projections (CMIP6)' },
          { key: 'polar', label: `4. Polar Connections — ${currentCountry?.name || selectedCode}` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === t.key ? 'bg-[#168C91] text-white' : 'bg-[#0B1C2D] text-slate-400 border border-white/10 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="text-xs font-mono text-cyan-300">Querying Copernicus ERA5, C3S SEAS5, and CMIP6 endpoints...</div>}

      {/* TAB 1: HISTORICAL */}
      {activeTab === 'historical' && historical && (
        <div className="space-y-6">
          {historical.status !== 'success' ? (
            <div className="p-6 bg-[#0B1C2D] rounded-xl border border-amber-500/30 text-xs text-amber-300">{historical.message}</div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-mono">1991–2020 Baseline Mean</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{historical.baseline_mean_temp_c}°C</div>
                </div>
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-mono">Warming Trend (1991–2024)</div>
                  <div className="text-2xl font-bold font-mono text-rose-300 mt-1">{historical.temp_trend_c_per_decade > 0 ? '+' : ''}{historical.temp_trend_c_per_decade}°C / dec</div>
                </div>
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-mono">Warmest / Coldest Day</div>
                  <div className="text-lg font-bold font-mono text-white mt-1">{historical.extremes.warmest_day_c}°C / {historical.extremes.coldest_day_c}°C</div>
                  <div className="text-[10px] text-slate-400 font-mono">{historical.extremes.warmest_day_date} · {historical.extremes.coldest_day_date}</div>
                </div>
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-mono">Wettest Single Day</div>
                  <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{historical.extremes.wettest_day_mm} mm</div>
                  <div className="text-[10px] text-slate-400 font-mono">{historical.extremes.wettest_day_date}</div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
                  <h3 className="text-sm font-bold text-white mb-1">Annual Temperature Anomaly (°C vs 1991–2020)</h3>
                  <p className="text-[11px] text-slate-400 mb-4">{historical.source}</p>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={historical.annual_series}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} unit="°C" />
                        <ReferenceLine y={0} stroke="#64748b" strokeDasharray="4 4" />
                        <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                        <Line type="monotone" dataKey="temp_anomaly_c" name="Anomaly (°C)" stroke="#fb7185" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
                  <h3 className="text-sm font-bold text-white mb-1">Seasonal Climatology Cycle (Monthly Mean)</h3>
                  <p className="text-[11px] text-slate-400 mb-4">Mean temperature (°C) & precipitation (mm/day) across 1991–2024</p>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={historical.seasonal_cycle}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                        <Legend />
                        <Bar dataKey="temp_c" name="Temp (°C)" fill="#38BDF8" />
                        <Bar dataKey="precip_mm_per_day" name="Precip (mm/d)" fill="#2DD4BF" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B1C2D] border border-white/10 text-xs text-slate-400">
                <strong>Methodology & Spatial Limitation:</strong> {historical.data_type} · {historical.limitation_note}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: SEASONAL OUTLOOK */}
      {activeTab === 'seasonal' && seasonal && (
        <div className="space-y-6">
          {seasonal.status !== 'success' ? (
            <div className="p-6 bg-[#0B1C2D] rounded-xl border border-amber-500/30 text-xs text-amber-300">{seasonal.message}</div>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <strong>Probabilistic Ensemble Outlook:</strong> {seasonal.uncertainty_and_limitations}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2"><Thermometer size={16} className="text-rose-400" /> Temperature Tercile Probabilities</h3>
                  <div className="space-y-2.5 text-xs font-mono">
                    {[
                      { label: 'Warmer than normal', pct: seasonal.temperature_probabilities.warmer_than_normal_pct, cls: 'bg-rose-500' },
                      { label: 'Near normal', pct: seasonal.temperature_probabilities.near_normal_pct, cls: 'bg-slate-400' },
                      { label: 'Cooler than normal', pct: seasonal.temperature_probabilities.cooler_than_normal_pct, cls: 'bg-sky-500' },
                    ].map(row => (
                      <div key={row.label}>
                        <div className="flex justify-between mb-1"><span className="text-slate-300">{row.label}</span><span className="text-white font-bold">{row.pct}%</span></div>
                        <div className="w-full h-2 bg-[#07131F] rounded-full overflow-hidden"><div className={`h-full ${row.cls}`} style={{ width: `${row.pct}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2"><CloudRain size={16} className="text-cyan-400" /> Precipitation Tercile Probabilities</h3>
                  <div className="space-y-2.5 text-xs font-mono">
                    {[
                      { label: 'Wetter than normal', pct: seasonal.precipitation_probabilities.wetter_than_normal_pct, cls: 'bg-cyan-400' },
                      { label: 'Near normal', pct: seasonal.precipitation_probabilities.near_normal_pct, cls: 'bg-slate-400' },
                      { label: 'Drier than normal', pct: seasonal.precipitation_probabilities.drier_than_normal_pct, cls: 'bg-amber-500' },
                    ].map(row => (
                      <div key={row.label}>
                        <div className="flex justify-between mb-1"><span className="text-slate-300">{row.label}</span><span className="text-white font-bold">{row.pct}%</span></div>
                        <div className="w-full h-2 bg-[#07131F] rounded-full overflow-hidden"><div className={`h-full ${row.cls}`} style={{ width: `${row.pct}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5 text-xs font-mono grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div><span className="text-slate-400 block">Issue Date</span>{seasonal.issue_date}</div>
                <div><span className="text-slate-400 block">Validity Window</span>{seasonal.validity_period}</div>
                <div><span className="text-slate-400 block">Source</span>{seasonal.source}</div>
                <div><span className="text-slate-400 block">Ensemble Size / Grid</span>{seasonal.ensemble_members_count} members · {seasonal.spatial_resolution}</div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: LONG-TERM CMIP6 PROJECTIONS */}
      {activeTab === 'projections' && (
        <div className="space-y-6">
          <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4 flex flex-wrap gap-4 items-center justify-between text-xs">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="font-mono text-slate-400 uppercase">Scenario:</span>
              {['ssp126', 'ssp245', 'ssp370', 'ssp585'].map(s => (
                <button key={s} onClick={() => setScenario(s)} className={`px-3 py-1.5 rounded-lg font-mono uppercase cursor-pointer ${scenario === s ? 'bg-[#168C91] text-white' : 'bg-[#07131F] text-slate-300 border border-white/15'}`}>
                  {s.replace('ssp', 'SSP')}
                </button>
              ))}
            </div>
            <div className="flex gap-2 items-center">
              <span className="font-mono text-slate-400 uppercase">Horizon:</span>
              {['2030s', '2050s', '2080s'].map(p => (
                <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg font-mono cursor-pointer ${period === p ? 'bg-[#168C91] text-white' : 'bg-[#07131F] text-slate-300 border border-white/15'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {projections?.status === 'success' ? (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-mono text-slate-400">Baseline (1981–2010)</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{projections.baseline_temp_c}°C</div>
                </div>
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-mono text-slate-400">Projected Change ({projections.period_years})</div>
                  <div className="text-2xl font-bold font-mono text-rose-300 mt-1">{projections.projected_temp_delta_c > 0 ? '+' : ''}{projections.projected_temp_delta_c}°C</div>
                  <div className="text-[10px] font-mono text-slate-400">Median: {projections.projected_temp_median_c}°C</div>
                </div>
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-mono text-slate-400">Model Ensemble Spread (p10–p90)</div>
                  <div className="text-lg font-bold font-mono text-amber-300 mt-1">{projections.model_spread_p10_c}°C to {projections.model_spread_p90_c}°C</div>
                </div>
                <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-mono text-slate-400">Projected Precipitation Δ</div>
                  <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">{projections.projected_precip_change_pct > 0 ? '+' : ''}{projections.projected_precip_change_pct}%</div>
                </div>
              </div>

              <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-5">
                <h3 className="text-sm font-bold text-white mb-1">{projections.scenario_label} — Temperature Trajectory (1981–2100)</h3>
                <p className="text-[11px] text-slate-400 mb-4">{projections.source} · {projections.coverage_note}</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={projections.timeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} unit="°C" domain={['auto', 'auto']} />
                      <Tooltip contentStyle={{ backgroundColor: '#07131F', borderColor: '#168C91', color: '#fff' }} />
                      <Legend />
                      <Line type="monotone" dataKey="historical_temp_c" name="Historical Baseline" stroke="#94A3B8" dot={false} />
                      <Line type="monotone" dataKey="projected_median_c" name="Multi-Model Median" stroke="#38BDF8" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="projected_p90_c" name="90th Percentile" stroke="#FB7185" strokeDasharray="3 3" dot={false} />
                      <Line type="monotone" dataKey="projected_p10_c" name="10th Percentile" stroke="#2DD4BF" strokeDasharray="3 3" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 bg-[#0B1C2D] rounded-xl border border-amber-500/30 text-xs text-amber-300">
              {projections?.message || 'Loading CMIP6 multi-model projections...'}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: POLAR CONNECTIONS */}
      {activeTab === 'polar' && polarConn && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs text-cyan-200">
            {polarConn.scientific_disclaimer}
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
              <span className="text-slate-400 block">Arctic Sea Ice Extent</span>
              <span className="text-xl font-bold text-cyan-300">{polarConn.live_polar_context.arctic_sea_ice_extent_m_km2 ?? '—'}M km²</span>
            </div>
            <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
              <span className="text-slate-400 block">Antarctic Sea Ice Extent</span>
              <span className="text-xl font-bold text-teal-300">{polarConn.live_polar_context.antarctic_sea_ice_extent_m_km2 ?? '—'}M km²</span>
            </div>
            <div className="bg-[#0B1C2D] border border-white/10 rounded-xl p-4">
              <span className="text-slate-400 block">Arctic Warming Anomaly ({polarConn.live_polar_context.latest_arctic_temp_year})</span>
              <span className="text-xl font-bold text-rose-300">+{polarConn.live_polar_context.latest_arctic_temp_anomaly_c ?? '—'}°C</span>
            </div>
          </div>

          <div className="space-y-5">
            {polarConn.connections.map((conn, idx) => (
              <div key={idx} className="bg-[#0B1C2D] border border-white/10 rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Compass size={17} className="text-cyan-400" /> {conn.theme}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase">{conn.hemisphere}</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{conn.physical_mechanism}</p>
                <div className="p-3 rounded-lg bg-[#07131F] border border-white/5 text-xs text-slate-300 leading-relaxed">
                  {conn.evidence_vs_debate}
                </div>
                {conn.supporting_papers?.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-cyan-400">Peer-Reviewed Literature in PolarSphere Library:</span>
                    {conn.supporting_papers.map(sp => (
                      <div key={sp.id} className="flex items-center justify-between gap-3 text-xs bg-[#07131F] p-2.5 rounded border border-white/5">
                        <span className="text-slate-200">{sp.title} <span className="text-slate-400 font-mono">({sp.journal}, {sp.year})</span></span>
                        <a href={sp.article_url} target="_blank" rel="noreferrer" className="text-cyan-300 hover:underline shrink-0 inline-flex items-center gap-1 no-underline">
                          Source <ExternalLink size={12} />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
