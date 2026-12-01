import { Link } from 'react-router-dom';
import { Globe, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[var(--color-primary)] text-white/70 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <Globe size={20} className="text-[var(--color-accent)]" />
              <span className="text-white font-semibold">PolarSphere</span>
            </div>
            <p className="text-sm leading-relaxed">
              Integrated Polar Science Outreach, Knowledge Repository
              and Media Dissemination Portal.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Explore</h4>
            <div className="space-y-2">
              {[
                ['/research', 'Research hub'],
                ['/climate', 'Climate dashboard'],
                ['/observatory', 'Polar observatory'],
                ['/learning', 'Learning center'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="block text-sm text-white/60 hover:text-white no-underline transition-colors duration-150">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Community */}
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Connect</h4>
            <div className="space-y-2">
              {[
                ['/events', 'Events'],
                ['/community', 'Community forum'],
                ['/media', 'Media center'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="block text-sm text-white/60 hover:text-white no-underline transition-colors duration-150">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Stay updated</h4>
            <p className="text-sm mb-3">Monthly digest of polar science developments.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-3 py-2 rounded-[var(--radius-md)] bg-white/10 border border-white/15 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-[var(--color-secondary)]"
              />
              <button className="px-3 py-2 bg-[var(--color-secondary)] hover:bg-[#14797E] text-white rounded-[var(--radius-md)] cursor-pointer border-none transition-colors duration-200">
                <Mail size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Latitude line divider */}
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} PolarSphere. Data sourced from NASA, NOAA, NSIDC, Copernicus.
          </p>
          <p className="text-xs text-white/40 font-mono">
            66.5°N — 90°S
          </p>
        </div>
      </div>
    </footer>
  );
}
