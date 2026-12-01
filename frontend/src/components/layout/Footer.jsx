import { Link } from 'react-router-dom';
import { Globe2, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B1C2D] border-t border-white/10 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <Globe2 size={20} className="text-cyan-400" />
              <span className="text-white font-bold">PolarSphere</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Integrated Polar Science Outreach, Knowledge Repository
              and Cryosphere Telemetry Platform.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Explore</h4>
            <div className="space-y-2">
              {[
                ['/research', 'Research Hub'],
                ['/climate', 'Climate Dashboard'],
                ['/observatory', 'Polar Observatory'],
                ['/learning', 'Learning Academy'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="block text-xs text-slate-400 hover:text-cyan-300 no-underline transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Connect</h4>
            <div className="space-y-2">
              {[
                ['/events', 'Events & Briefings'],
                ['/community', 'Communities & Forum'],
                ['/media', 'Media & Bulletins'],
                ['/admin/login', 'Mission Control (Admin)'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="block text-xs text-slate-400 hover:text-cyan-300 no-underline transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Data Provenance</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Telemetry & observations integrated from NASA Earthdata CMR, NASA GISS GISTEMP v4, Copernicus CDS, NOAA, and NSIDC.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              66.5°N — 90°S · Operational
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} PolarSphere Scientific Consortium.</p>
          <p className="font-mono text-cyan-400/70">POLARSPHERE MISSION INTERFACE v2.0</p>
        </div>
      </div>
    </footer>
  );
}
