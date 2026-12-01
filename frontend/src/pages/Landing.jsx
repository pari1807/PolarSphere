import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass, ArrowRight, CheckCircle2, Calendar, Users, Bell, Radio, RefreshCw
} from 'lucide-react';
import api from '../api/client';

export default function Landing() {
  const [climateOverview, setClimateOverview] = useState(null);
  const [papers, setPapers] = useState([]);
  const [events, setEvents] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [news, setNews] = useState([]);
  const [stationsCount, setStationsCount] = useState(0);
  const [activePoleTab, setActivePoleTab] = useState('arctic');
  const [refreshing, setRefreshing] = useState(false);

  const loadLandingData = useCallback((bypassCache = false) => {
    const q = bypassCache ? '?refresh=1' : '';
    if (bypassCache) setRefreshing(true);
    Promise.all([
      api.get(`/climate/overview/${q}`).then(res => setClimateOverview(res.data)).catch(() => {}),
      api.get(`/public/landing/${q}`).then(res => {
        const d = res.data || {};
        setPapers(d.papers || []);
        setEvents(d.events || []);
        setCommunities(d.communities || []);
        setNews(d.news || []);
        setStationsCount(d.stations_count || 0);
      }).catch(() => {}),
    ]).finally(() => setRefreshing(false));
  }, []);

  useEffect(() => {
    loadLandingData(false);
  }, [loadLandingData]);

  return (
    <div className="flex flex-col bg-[#07131F] text-slate-100">
      {/* ── 1. Live Cryosphere Telemetry Ticker ── */}
      <div className="bg-[#040B14] border-b border-white/10 px-6 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 font-mono">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Radio size={12} />
              LIVE CRYOSPHERE TELEMETRY
            </span>
            <span className="text-white/25 hidden sm:inline">•</span>
            <span className="text-slate-400 hidden sm:inline">NASA GISS / NASA EOSDIS / COPERNICUS CDS / NSIDC</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-cyan-300">
            <span>ARCTIC ICE: {climateOverview?.arctic_ice?.extent ?? '12.8'}M km²</span>
            <span>ANTARCTIC ICE: {climateOverview?.antarctic_ice?.extent ?? '13.0'}M km²</span>
            <span className="text-amber-300">
              TEMP: {climateOverview?.temperature?.anomaly != null ? `+${climateOverview.temperature.anomaly}°C` : '+1.19°C'}
            </span>
            <button
              type="button"
              onClick={() => loadLandingData(true)}
              disabled={refreshing}
              title="Refresh live data"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Syncing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {/* ── 2. Cinematic Dark Mission Hero ── */}
      <section className="relative bg-[#0B1C2D] pt-20 pb-28 px-6 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:28px_28px]"></div>
        <div className="max-w-6xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono mb-8 tracking-wider">
            <Compass size={14} className="text-[#168C91]" />
            INTEGRATED POLAR SCIENCE PLATFORM & KNOWLEDGE REPOSITORY
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-5xl mx-auto leading-tight text-white">
            Where Earth's Cryosphere Meets Open Intelligence
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 font-normal leading-relaxed">
            Satellite observations, sea-ice dynamics, peer-reviewed research archives,
            and global polar monitoring stations built for scientists, students, and citizens.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/climate"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold transition-all shadow-lg text-sm sm:text-base no-underline"
            >
              Explore Climate Dashboard <ArrowRight size={18} />
            </Link>
            <Link
              to="/observatory"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-white/5 hover:bg-white/10 text-white font-semibold border border-white/15 transition-all text-sm sm:text-base no-underline"
            >
              Interactive Polar Map
            </Link>
            <Link
              to="/research"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-transparent hover:bg-white/5 text-cyan-300 font-semibold transition-all text-sm sm:text-base no-underline"
            >
              Browse Research Papers
            </Link>
          </div>
        </div>
      </section>

      {/* ── 3. Vital Signs of the Cryosphere ── */}
      <section className="max-w-7xl mx-auto px-6 -mt-12 relative z-20 w-full mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-[#0B1C2D] rounded-xl border border-cyan-500/20 p-6 shadow-xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Arctic Sea Ice</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/15 text-rose-300">
                {climateOverview?.arctic_ice?.anomaly ?? '-5.2'}%
              </span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-white my-2">
              {climateOverview?.arctic_ice?.extent != null ? `${climateOverview.arctic_ice.extent}M km²` : '—'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Observed by NSIDC & NASA radiometry ({climateOverview?.arctic_ice?.date || 'Latest'}).
            </p>
          </div>

          <div className="bg-[#0B1C2D] rounded-xl border border-cyan-500/20 p-6 shadow-xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Antarctic Sea Ice</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/15 text-rose-300">
                {climateOverview?.antarctic_ice?.anomaly ?? '-8.4'}%
              </span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-white my-2">
              {climateOverview?.antarctic_ice?.extent != null ? `${climateOverview.antarctic_ice.extent}M km²` : '—'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Southern Ocean seasonal ice monitoring ({climateOverview?.antarctic_ice?.date || 'Latest'}).
            </p>
          </div>

          <div className="bg-[#0B1C2D] rounded-xl border border-cyan-500/20 p-6 shadow-xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Temp Anomaly</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                +{climateOverview?.temperature?.arctic_anomaly ?? '2.93'}°C Arctic
              </span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-white my-2">
              {climateOverview?.temperature?.anomaly != null ? `+${climateOverview.temperature.anomaly}°C` : '—'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              NASA GISS GISTEMP v4 global anomaly ({climateOverview?.temperature?.year || '2025'}).
            </p>
          </div>

          <div className="bg-[#0B1C2D] rounded-xl border border-cyan-500/20 p-6 shadow-xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Polar Stations</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">Active</span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-white my-2">
              {stationsCount || '5'} Facilities
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Permanent field bases transmitting atmospheric and glaciological data.
            </p>
          </div>
        </div>
      </section>

      {/* ── 4. Live Announcements & Bulletins (Synced from Admin Content) ── */}
      {news.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 mb-12 w-full">
          <div className="bg-[#0B1C2D] border border-amber-400/25 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Bell size={20} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono uppercase text-amber-300 font-bold">
                  {news[0].is_announcement ? 'Platform Announcement' : news[0].category}
                </span>
                <h3 className="text-sm font-bold text-white">{news[0].title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{news[0].summary}</p>
              </div>
            </div>
            <Link to="/media" className="text-xs font-semibold text-cyan-300 hover:underline whitespace-nowrap no-underline">
              View All Bulletins →
            </Link>
          </div>
        </section>
      )}

      {/* ── 5. Dual-Pole Interactive Explorer ── */}
      <section className="max-w-6xl mx-auto px-6 py-10 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Comparative Cryology</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
            Two Extremes: Understanding the Polar Contrasts
          </h2>
          <div className="inline-flex rounded-lg border border-white/10 p-1 bg-[#0B1C2D] mt-4">
            <button
              onClick={() => setActivePoleTab('arctic')}
              className={`px-6 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all cursor-pointer ${
                activePoleTab === 'arctic' ? 'bg-[#168C91] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              The Arctic (Northern Ocean)
            </button>
            <button
              onClick={() => setActivePoleTab('antarctic')}
              className={`px-6 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all cursor-pointer ${
                activePoleTab === 'antarctic' ? 'bg-[#168C91] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Antarctica (Southern Continent)
            </button>
          </div>
        </div>

        <div className="bg-[#0B1C2D] rounded-2xl border border-white/10 p-8">
          {activePoleTab === 'arctic' ? (
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">Northern Hemisphere · 66.5°N – 90°N</span>
                <h3 className="text-2xl font-bold text-white mt-2 mb-4">The Arctic Ocean & Indigenous Cryosphere</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  The Arctic is an ocean basin surrounded by eight nations, warming up to 3× faster than the global average due to ice-albedo feedback.
                </p>
                <div className="space-y-2 text-xs text-slate-400 mb-6">
                  <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-cyan-400" /> Vulnerable to summer sea-ice retreat & permafrost carbon thaw</div>
                  <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-cyan-400" /> Home to 4 million residents and diverse marine ecosystems</div>
                </div>
                <Link to="/observatory" className="text-sm font-semibold text-cyan-300 hover:underline no-underline">
                  Inspect Arctic Stations in Observatory →
                </Link>
              </div>
              <div className="bg-[#07131F] rounded-xl p-6 border border-white/10 font-mono text-xs space-y-4">
                <div className="border-b border-white/10 pb-3"><span className="text-slate-400 block text-[10px] uppercase">Winter Mean</span><span className="text-xl font-bold text-cyan-300">-34°C (-29°F)</span></div>
                <div className="border-b border-white/10 pb-3"><span className="text-slate-400 block text-[10px] uppercase">Summer Mean</span><span className="text-xl font-bold text-cyan-300">0°C (32°F)</span></div>
                <div><span className="text-slate-400 block text-[10px] uppercase">Ice Regime</span><span className="text-sm font-bold text-white">Dynamic Floating Sea Ice (1–4m)</span></div>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-mono text-teal-400 uppercase tracking-wider font-bold">Southern Hemisphere · 60°S – 90°S</span>
                <h3 className="text-2xl font-bold text-white mt-2 mb-4">The Antarctic Ice Sheet & Southern Ocean</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  Earth's coldest continent stores ~70% of planetary freshwater and is governed exclusively for peace and science under the 1959 Antarctic Treaty.
                </p>
                <div className="space-y-2 text-xs text-slate-400 mb-6">
                  <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-400" /> Grounded ice shelves up to 4,776m thick (EPICA Dome C)</div>
                  <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-400" /> Critical grounding-line monitoring at Thwaites & Pine Island</div>
                </div>
                <Link to="/observatory" className="text-sm font-semibold text-teal-300 hover:underline no-underline">
                  Inspect Antarctic Stations in Observatory →
                </Link>
              </div>
              <div className="bg-[#07131F] rounded-xl p-6 border border-white/10 font-mono text-xs space-y-4">
                <div className="border-b border-white/10 pb-3"><span className="text-slate-400 block text-[10px] uppercase">Interior Mean</span><span className="text-xl font-bold text-teal-300">-57°C (-70°F)</span></div>
                <div className="border-b border-white/10 pb-3"><span className="text-slate-400 block text-[10px] uppercase">Record Cold</span><span className="text-xl font-bold text-teal-300">-89.2°C (Vostok)</span></div>
                <div><span className="text-slate-400 block text-[10px] uppercase">Ice Thickness</span><span className="text-sm font-bold text-white">Continental Sheet up to 4.7 km</span></div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 6. Published Research Papers (Synced with Admin) ── */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-end mb-8">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Knowledge Hub</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Latest Published Research</h2>
          </div>
          <Link to="/research" className="text-sm font-semibold text-cyan-300 hover:underline flex items-center gap-1 no-underline">
            Browse All Papers <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {papers.map(paper => (
            <div key={paper.id} className="bg-[#0B1C2D] rounded-xl border border-white/10 hover:border-cyan-400/40 p-6 flex flex-col justify-between transition-colors">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-mono uppercase tracking-wider mb-3">
                  {paper.category_name}
                </span>
                <h3 className="font-bold text-lg text-white mb-2 leading-snug line-clamp-2">{paper.title}</h3>
                <p className="text-xs text-slate-400 mb-3">{paper.year} · {paper.authors}</p>
                <p className="text-xs text-slate-300 line-clamp-3 mb-4 leading-relaxed">{paper.plain_summary}</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400 capitalize">{paper.reading_level}</span>
                <Link to={`/research/${paper.id}`} className="font-semibold text-cyan-300 hover:underline no-underline">
                  Read Report →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 7. Live Events & Communities Spotlight (Synced with Admin) ── */}
      <section className="bg-[#0B1C2D] border-y border-white/10 py-16 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10">
          {/* Upcoming Events */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Calendar size={20} className="text-cyan-400" /> Scientific Events
              </h2>
              <Link to="/events" className="text-xs font-semibold text-cyan-300 hover:underline no-underline">
                All Events →
              </Link>
            </div>
            <div className="space-y-3">
              {events.length === 0 ? (
                <p className="text-xs text-slate-400">No upcoming events published.</p>
              ) : events.map(ev => (
                <Link key={ev.id} to={`/events/${ev.id}`} className="block p-4 rounded-xl bg-[#07131F] border border-white/10 hover:border-cyan-400/40 no-underline transition-colors">
                  <div className="flex justify-between items-center text-[11px] font-mono text-cyan-300 mb-1">
                    <span>{ev.type_display}</span>
                    <span>{new Date(ev.start_time).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-bold text-sm text-white">{ev.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{ev.speaker_name} · {ev.venue}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Published Communities */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Users size={20} className="text-emerald-400" /> Polar Communities
              </h2>
              <Link to="/community" className="text-xs font-semibold text-cyan-300 hover:underline no-underline">
                Explore Community →
              </Link>
            </div>
            <div className="space-y-3">
              {communities.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#07131F] border border-white/10 text-xs text-slate-400">
                  Join live discussions, scientist Q&A, and community polls in the Community Hub.
                </div>
              ) : communities.map(c => (
                <Link key={c.id} to="/community" className="block p-4 rounded-xl bg-[#07131F] border border-white/10 hover:border-cyan-400/40 no-underline transition-colors">
                  <div className="flex justify-between items-center text-[11px] font-mono text-emerald-300 mb-1">
                    <span>{c.category}</span>
                    <span>{c.members_count} members</span>
                  </div>
                  <h3 className="font-bold text-sm text-white">{c.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{c.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
