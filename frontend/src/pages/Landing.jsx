import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass, ArrowRight, ShieldCheck, Thermometer,
  Layers, Database, Activity, MapPin, Search,
  Globe2, BookOpen, Calendar, Users, Award,
  CheckCircle2, ChevronRight, Wind, AlertTriangle,
  Info, ExternalLink, Sparkles
} from 'lucide-react';
import api from '../api/client';

export default function Landing() {
  const [climateOverview, setClimateOverview] = useState(null);
  const [featuredPapers, setFeaturedPapers] = useState([]);
  const [stationsCount, setStationsCount] = useState(0);
  const [activePoleTab, setActivePoleTab] = useState('arctic');

  useEffect(() => {
    api.get('/climate/overview/')
      .then(res => setClimateOverview(res.data))
      .catch(() => {});

    api.get('/research/papers/?featured=true')
      .then(res => setFeaturedPapers(res.data.slice(0, 3)))
      .catch(() => {});

    api.get('/observatory/stations/')
      .then(res => setStationsCount(res.data.length))
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col bg-[#F5F8FA] text-[#243B53]">
      {/* ── 1. Telemetry Top Status Ribbon ── */}
      <div className="bg-[#0B1D30] border-b border-white/10 px-6 py-2 text-white/80 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 font-mono">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#27AB83]">
              <span className="w-2 h-2 rounded-full bg-[#27AB83] animate-pulse"></span>
              LIVE CRYOSPHERE TELEMETRY
            </span>
            <span className="text-white/30 hidden sm:inline">•</span>
            <span className="text-white/60 hidden sm:inline">DATA FEEDS: NASA EOSDIS / COPERNICUS CDS / NOAA NCEI</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-white/60">
            <span>ARCTIC: 4.28M km²</span>
            <span>ANTARCTIC: 2.14M km²</span>
            <span className="text-[#F0B429]">ANOMALY: -12.4%</span>
          </div>
        </div>
      </div>

      {/* ── 2. Cinematic Hero Section ── */}
      <section className="relative bg-[#102A43] text-white pt-24 pb-28 px-6 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#B9E6F2_1px,transparent_1px)] [background-size:28px_28px]"></div>
        <div className="max-w-6xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#B9E6F2] text-xs font-mono mb-8 tracking-wider">
            <Compass size={14} className="text-[#168C91]" />
            INTEGRATED POLAR SCIENCE PLATFORM & KNOWLEDGE REPOSITORY
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-5xl mx-auto leading-tight sm:leading-none">
            Where Earth's Cryosphere Meets Open Intelligence
          </h1>

          <p className="text-lg sm:text-2xl text-white/85 max-w-3xl mx-auto mb-10 font-normal leading-relaxed">
            Satellite observations, sea ice trends, peer-reviewed archives,
            and global polar research stations made accessible to scientists, students, and citizens.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/climate"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold transition-all shadow-lg hover:shadow-cyan-900/30 text-sm sm:text-base cursor-pointer"
            >
              Explore Climate Dashboard <ArrowRight size={18} />
            </Link>
            <Link
              to="/observatory"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition-all text-sm sm:text-base cursor-pointer"
            >
              Interactive Polar Map
            </Link>
            <Link
              to="/research"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-transparent hover:bg-white/5 text-white/80 hover:text-white font-semibold transition-all text-sm sm:text-base cursor-pointer"
            >
              Browse Research Papers
            </Link>
          </div>
        </div>
      </section>

      {/* ── 3. The 4 Vital Signs of the Cryosphere ── */}
      <section className="max-w-7xl mx-auto px-6 -mt-12 relative z-20 w-full mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1 */}
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#627D98]">Arctic Sea Ice Extent</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-50 text-[#E12D39] font-medium">-12.4% / dec</span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-[#102A43] my-2">
              {climateOverview?.arctic_ice?.extent ? `${climateOverview.arctic_ice.extent}M km²` : '4.28M km²'}
            </div>
            <p className="text-xs text-[#627D98] leading-relaxed">
              Observed daily by NASA MODIS & AMSR2. Lowest multi-year ice volume on modern record.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#627D98]">Antarctic Sea Ice Extent</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-50 text-[#E12D39] font-medium">-8.7% anomaly</span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-[#102A43] my-2">
              {climateOverview?.antarctic_ice?.extent ? `${climateOverview.antarctic_ice.extent}M km²` : '2.14M km²'}
            </div>
            <p className="text-xs text-[#627D98] leading-relaxed">
              Unprecedented winter extent retreat observed across the Bellingshausen and Weddell seas.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#627D98]">Polar Temp Anomaly</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-50 text-[#F0B429] font-medium">+3.1°C Arctic</span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-[#102A43] my-2">
              {climateOverview?.temperature?.anomaly ? `+${climateOverview.temperature.anomaly}°C` : '+1.18°C'}
            </div>
            <p className="text-xs text-[#627D98] leading-relaxed">
              Arctic amplification is causing the polar north to warm 3 to 4 times faster than the global mean.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#627D98]">Active Polar Stations</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-50 text-[#27AB83] font-medium">Telemetry live</span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-[#102A43] my-2">
              {stationsCount || '48'} Facilities
            </div>
            <p className="text-xs text-[#627D98] leading-relaxed">
              Permanent stations, ice core camps, and automatic weather buoys transmitting continuous data.
            </p>
          </div>
        </div>
      </section>

      {/* ── 4. Interactive Dual-Pole Comparison (Arctic vs Antarctic) ── */}
      <section className="max-w-6xl mx-auto px-6 py-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#168C91]">Comparative Cryology</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] mt-2 mb-4">
            Two Extremes: Understanding the Polar Contrasts
          </h2>
          <p className="text-sm sm:text-base text-[#627D98]">
            The Arctic is a semi-enclosed ocean covered by a thin layer of sea ice, while Antarctica is an isolated continental landmass blanketed by a massive ice sheet.
          </p>

          <div className="inline-flex rounded-lg border border-[#D9E2EC] p-1 bg-white mt-6 shadow-sm">
            <button
              onClick={() => setActivePoleTab('arctic')}
              className={`px-6 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all cursor-pointer ${
                activePoleTab === 'arctic'
                  ? 'bg-[#168C91] text-white shadow-sm'
                  : 'text-[#627D98] hover:text-[#102A43]'
              }`}
            >
              The Arctic (Northern Ocean)
            </button>
            <button
              onClick={() => setActivePoleTab('antarctic')}
              className={`px-6 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all cursor-pointer ${
                activePoleTab === 'antarctic'
                  ? 'bg-[#168C91] text-white shadow-sm'
                  : 'text-[#627D98] hover:text-[#102A43]'
              }`}
            >
              Antarctica (Southern Continent)
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D9E2EC] p-8 shadow-sm">
          {activePoleTab === 'arctic' ? (
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-mono text-[#168C91] uppercase tracking-wider font-bold">Northern Hemisphere • 66.5°N - 90°N</span>
                <h3 className="text-2xl font-bold text-[#102A43] mt-2 mb-4">The Arctic Ocean & Indigenous Cryosphere</h3>
                <p className="text-sm text-[#243B53] leading-relaxed mb-4">
                  The Arctic is not a landmass—it is an ocean basin surrounded by eight nations (Canada, Denmark/Greenland, Iceland, Norway, Sweden, Finland, Russia, USA). Over 4 million people, including indigenous Inuit, Sami, and Chukchi peoples, inhabit this fragile maritime biome.
                </p>
                <div className="space-y-2 text-xs text-[#627D98] mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#168C91]" />
                    <span><strong>Key Physics:</strong> Vulnerable to the Albedo feedback loop (dark open ocean absorbs 90% of solar radiation).</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#168C91]" />
                    <span><strong>Apex Fauna:</strong> Polar bears, narwhals, beluga whales, Arctic foxes, and walruses.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#168C91]" />
                    <span><strong>Current Threat:</strong> Complete loss of summer sea ice projected within decades by CMIP6 models.</span>
                  </div>
                </div>
                <Link to="/observatory" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168C91] hover:underline">
                  Inspect Arctic Stations in Observatory →
                </Link>
              </div>

              <div className="bg-[#102A43] text-white rounded-xl p-6 font-mono text-xs space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/60 block text-[10px] uppercase">Average Winter Temp</span>
                  <span className="text-xl font-bold text-[#B9E6F2]">-34°C (-29°F)</span>
                </div>
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/60 block text-[10px] uppercase">Average Summer Temp</span>
                  <span className="text-xl font-bold text-[#B9E6F2]">0°C (32°F)</span>
                </div>
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/60 block text-[10px] uppercase">Ice Type</span>
                  <span className="text-sm font-bold text-white">Dynamic Sea Ice (1 to 4 meters thick)</span>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px] uppercase">Human Governance</span>
                  <span className="text-sm font-bold text-white">Arctic Council & Sovereign Sovereign EEZs</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-mono text-[#168C91] uppercase tracking-wider font-bold">Southern Hemisphere • 60°S - 90°S</span>
                <h3 className="text-2xl font-bold text-[#102A43] mt-2 mb-4">The Antarctic Ice Sheet & Southern Ocean</h3>
                <p className="text-sm text-[#243B53] leading-relaxed mb-4">
                  Antarctica is the coldest, windiest, highest, and driest continent on Earth. It stores roughly 70% of the planet's freshwater and 90% of all terrestrial ice. If completely melted, its ice sheet would raise global sea levels by approximately 58 meters.
                </p>
                <div className="space-y-2 text-xs text-[#627D98] mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#168C91]" />
                    <span><strong>Key Physics:</strong> Grounded continental ice sheet buttressed by floating ice shelves (e.g., Thwaites Glacier, Ross).</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#168C91]" />
                    <span><strong>Apex Fauna:</strong> Emperor and Adélie penguins, leopard seals, blue whales, and Antarctic krill.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#168C91]" />
                    <span><strong>Human Governance:</strong> Governed exclusively for peace and science under the 1959 Antarctic Treaty.</span>
                  </div>
                </div>
                <Link to="/observatory" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168C91] hover:underline">
                  Inspect Antarctic Stations in Observatory →
                </Link>
              </div>

              <div className="bg-[#102A43] text-white rounded-xl p-6 font-mono text-xs space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/60 block text-[10px] uppercase">Average Interior Temp</span>
                  <span className="text-xl font-bold text-[#B9E6F2]">-57°C (-70°F)</span>
                </div>
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/60 block text-[10px] uppercase">Record Coldest Point</span>
                  <span className="text-xl font-bold text-[#B9E6F2]">-89.2°C (Vostok Station, 1983)</span>
                </div>
                <div className="border-b border-white/10 pb-3">
                  <span className="text-white/60 block text-[10px] uppercase">Ice Thickness</span>
                  <span className="text-sm font-bold text-white">Up to 4,776 meters (15,669 ft) thick</span>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px] uppercase">Indigenous Population</span>
                  <span className="text-sm font-bold text-white">0 permanent residents (Rotational scientists only)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 5. Why the Cryosphere Matters (4 Planetary Pillars) ── */}
      <section className="bg-white py-20 px-6 border-y border-[#D9E2EC]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#168C91]">Planetary Equilibrium</span>
            <h2 className="text-3xl font-extrabold text-[#102A43] mt-2 mb-3">
              Why the Polar Cryosphere Matters to Every Human
            </h2>
            <p className="text-sm text-[#627D98]">
              The poles are not isolated wastelands; they are Earth's primary thermodynamic regulators.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl border border-[#D9E2EC] bg-[#F5F8FA] hover:border-[#168C91] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#168C91]/10 text-[#168C91] flex items-center justify-center font-bold font-mono mb-4">
                01
              </div>
              <h3 className="font-bold text-base text-[#102A43] mb-2">The Planetary Albedo Shield</h3>
              <p className="text-xs text-[#627D98] leading-relaxed">
                Bright white sea ice reflects up to 85% of incoming solar energy back into space. As ice melts into dark open ocean, that water absorbs 90% of heat, triggering runaway warming.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#D9E2EC] bg-[#F5F8FA] hover:border-[#168C91] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#168C91]/10 text-[#168C91] flex items-center justify-center font-bold font-mono mb-4">
                02
              </div>
              <h3 className="font-bold text-base text-[#102A43] mb-2">The Ocean Conveyor (AMOC)</h3>
              <p className="text-xs text-[#627D98] leading-relaxed">
                Cold, dense, saline water sinking in the Greenland and Weddell seas drives the Atlantic Meridional Overturning Circulation, redistributing heat across the entire globe.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#D9E2EC] bg-[#F5F8FA] hover:border-[#168C91] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#168C91]/10 text-[#168C91] flex items-center justify-center font-bold font-mono mb-4">
                03
              </div>
              <h3 className="font-bold text-base text-[#102A43] mb-2">Sea Level Rise Buffer</h3>
              <p className="text-xs text-[#627D98] leading-relaxed">
                Thermal expansion of warming seawater combined with glacial runoff from Greenland and West Antarctica directly dictates coastal inundation for hundreds of millions of people.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#D9E2EC] bg-[#F5F8FA] hover:border-[#168C91] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#168C91]/10 text-[#168C91] flex items-center justify-center font-bold font-mono mb-4">
                04
              </div>
              <h3 className="font-bold text-base text-[#102A43] mb-2">Cold Biosphere Engines</h3>
              <p className="text-xs text-[#627D98] leading-relaxed">
                Nutrient-rich polar upwellings support massive swarms of Antarctic krill—the keystone species supporting the global marine food chain and massive carbon sequestration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Featured Peer-Reviewed Research ── */}
      <section className="py-20 px-6 max-w-6xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#168C91]">Knowledge Hub</span>
            <h2 className="text-3xl font-extrabold text-[#102A43] mt-1">Curated Research Publications</h2>
            <p className="text-sm text-[#627D98] mt-1">Peer-reviewed findings accompanied by plain-language non-technical summaries.</p>
          </div>
          <Link to="/research" className="text-sm font-semibold text-[#168C91] hover:underline flex items-center gap-1">
            Browse Full Repository ({featuredPapers.length ? '1,200+' : '...'}) <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredPapers.map(paper => (
            <div key={paper.id} className="bg-white rounded-xl border border-[#D9E2EC] p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#B9E6F2]/40 text-[#102A43] text-xs font-semibold uppercase tracking-wider mb-3">
                  {paper.category_name}
                </span>
                <h3 className="font-bold text-lg text-[#102A43] mb-2 leading-snug line-clamp-2">
                  {paper.title}
                </h3>
                <p className="text-xs text-[#627D98] mb-3">
                  {paper.year} • {paper.authors}
                </p>
                <div className="bg-[#F5F8FA] p-3 rounded-lg border-l-2 border-[#168C91] mb-4">
                  <span className="text-[10px] uppercase font-bold text-[#168C91] block mb-1">Plain Summary</span>
                  <p className="text-xs text-[#243B53] line-clamp-3 leading-relaxed">
                    {paper.plain_summary}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#D9E2EC] flex items-center justify-between text-xs">
                <span className="text-[#627D98] capitalize">{paper.reading_level}</span>
                <Link to={`/research/${paper.id}`} className="font-semibold text-[#168C91] hover:underline">
                  Read Report →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 7. Interactive Geospatial Observatory Teaser ── */}
      <section className="bg-[#102A43] text-white py-16 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="max-w-xl">
            <span className="text-xs font-mono text-[#B9E6F2] uppercase tracking-wider font-bold">Spatial Geoportal</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 mb-4 leading-tight">
              Track Over 40+ Research Stations Across Both Poles
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
              Our interactive Leaflet observatory maps permanent stations like McMurdo, Amundsen-Scott, Ny-Ålesund, and Concordia with live temperature and spatial coordinates.
            </p>
            <div className="flex gap-4">
              <Link
                to="/observatory"
                className="px-6 py-3 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Open Full Observatory Map
              </Link>
            </div>
          </div>

          <div className="w-full md:w-96 bg-white/10 rounded-2xl p-6 border border-white/20 backdrop-blur-sm space-y-4 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-white/60">Ny-Ålesund (Norway, 78.9°N)</span>
              <span className="text-[#B9E6F2] font-bold">-6.4°C</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-white/60">Amundsen-Scott (USA, 90.0°S)</span>
              <span className="text-[#B9E6F2] font-bold">-48.2°C</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-white/60">Concordia (France/Italy, 75.1°S)</span>
              <span className="text-[#B9E6F2] font-bold">-54.8°C</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60">Halley VI (UK, 75.6°S)</span>
              <span className="text-[#B9E6F2] font-bold">-21.0°C</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. Who Is PolarSphere For? ── */}
      <section className="py-20 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-[#168C91]">User Pathways</span>
          <h2 className="text-3xl font-extrabold text-[#102A43] mt-2 mb-3">
            Tailored for Every Corner of Science
          </h2>
          <p className="text-sm text-[#627D98]">
            Whether conducting advanced climate modeling or preparing a high school biology lecture, PolarSphere provides customized experiences.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
            <h3 className="font-bold text-base text-[#102A43] mb-2">Researchers</h3>
            <p className="text-xs text-[#627D98] leading-relaxed mb-4">
              Direct access to clean JSON endpoints for sea-ice extents, temperature anomalies, and station telemetry for data pipelines.
            </p>
            <Link to="/climate" className="text-xs font-semibold text-[#168C91] hover:underline">
              Access Data Feeds →
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
            <h3 className="font-bold text-base text-[#102A43] mb-2">Students</h3>
            <p className="text-xs text-[#627D98] leading-relaxed mb-4">
              Jargon-free research summaries, interactive maps, and self-assessment quizzes to master polar oceanography.
            </p>
            <Link to="/learning" className="text-xs font-semibold text-[#168C91] hover:underline">
              Start Learning Modules →
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
            <h3 className="font-bold text-base text-[#102A43] mb-2">Educators</h3>
            <p className="text-xs text-[#627D98] leading-relaxed mb-4">
              Curriculum-ready slide decks, field expedition journals, high-resolution photography, and webinar recordings.
            </p>
            <Link to="/media" className="text-xs font-semibold text-[#168C91] hover:underline">
              Browse Media Assets →
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#D9E2EC] shadow-sm">
            <h3 className="font-bold text-base text-[#102A43] mb-2">Public & Policy</h3>
            <p className="text-xs text-[#627D98] leading-relaxed mb-4">
              Live symposiums, direct Q&A with active scientists, and transparent verifiable climate indices.
            </p>
            <Link to="/community" className="text-xs font-semibold text-[#168C91] hover:underline">
              Join Forum Discussions →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 9. Institutional Provenance & Partners ── */}
      <section className="bg-white py-12 px-6 border-t border-[#D9E2EC]">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-xs font-mono uppercase tracking-wider text-[#627D98] mb-6">
            Built with Data & Satellite Imagery From Global Space & Climate Agencies
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-80 text-sm font-semibold text-[#102A43]">
            <span>NASA Earthdata (EOSDIS)</span>
            <span>Copernicus Climate Change (ECMWF)</span>
            <span>NOAA Climate at a Glance</span>
            <span>National Snow & Ice Data Center (NSIDC)</span>
            <span>British Antarctic Survey (BAS)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
