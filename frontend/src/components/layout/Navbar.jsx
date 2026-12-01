import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Globe2, BookOpen, BarChart3, Map, Calendar,
  Users, Image, GraduationCap, User, LogOut,
  Menu, X, ChevronDown, ShieldCheck, Library, Database, FlaskConical, Compass
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/research-library', label: 'Library', icon: Library },
  { to: '/climate-data-library', label: 'Datasets', icon: Database },
  { to: '/climate-data-lab', label: 'Data Lab', icon: FlaskConical },
  { to: '/country-climate-outlook', label: 'Outlook', icon: Compass },
  { to: '/climate', label: 'Climate', icon: BarChart3 },
  { to: '/observatory', label: 'Map', icon: Map },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/media', label: 'Media', icon: Image },
  { to: '/learning', label: 'Learning', icon: GraduationCap },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0B1C2D]/95 backdrop-blur-md border-b border-white/10">
      <nav className="max-w-7xl mx-auto flex items-center justify-between h-16 px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-white font-bold text-lg no-underline">
          <Globe2 size={24} className="text-cyan-400" />
          <div className="leading-none">
            <span>PolarSphere</span>
            <span className="block text-[9px] font-mono text-cyan-400 tracking-widest mt-0.5">CRYOSPHERE PORTAL</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium no-underline transition-colors duration-150 ${
                  active
                    ? 'bg-[#168C91] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            );
          })}
        </div>

        {/* Auth / User */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-100 text-xs font-mono cursor-pointer"
              >
                <User size={15} className="text-cyan-400" />
                <span>{user.username}</span>
                <ChevronDown size={13} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-[#0B1C2D] rounded-xl shadow-2xl border border-white/15 py-1.5 z-50">
                  {(user.is_staff || user.is_superuser) && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-white/5 no-underline border-b border-white/10"
                    >
                      <ShieldCheck size={14} /> Admin Mission Control
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 no-underline"
                  >
                    User Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 no-underline"
                  >
                    Profile Settings
                  </Link>
                  <hr className="my-1 border-white/10" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-rose-400 hover:bg-white/5 bg-transparent border-none cursor-pointer flex items-center gap-2"
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-slate-300 hover:text-white text-sm font-medium no-underline px-3 py-2"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="bg-[#168C91] hover:bg-[#14797E] text-white text-sm font-semibold px-4 py-2 rounded-lg no-underline transition-colors duration-200"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="lg:hidden text-white bg-transparent border-none cursor-pointer p-1"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0B1C2D] border-t border-white/10 px-6 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 text-sm no-underline"
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
          <hr className="border-white/10 my-2" />
          {user ? (
            <>
              {(user.is_staff || user.is_superuser) && (
                <Link to="/admin/dashboard" className="block px-3 py-2.5 text-cyan-300 font-semibold text-sm no-underline">Admin Mission Control</Link>
              )}
              <Link to="/dashboard" className="block px-3 py-2.5 text-slate-200 text-sm no-underline">Dashboard</Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-rose-400 text-sm bg-transparent border-none cursor-pointer">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-3 py-2.5 text-slate-200 text-sm no-underline">Sign in</Link>
              <Link to="/register" className="block px-3 py-2.5 bg-[#168C91] text-white text-sm text-center rounded-lg no-underline mt-2">Get started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
