import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Globe, BookOpen, BarChart3, Map, Calendar,
  Users, Image, GraduationCap, User, LogOut,
  Menu, X, ChevronDown,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/research', label: 'Research', icon: BookOpen },
  { to: '/climate', label: 'Climate', icon: BarChart3 },
  { to: '/observatory', label: 'Observatory', icon: Map },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/media', label: 'Media', icon: Image },
  { to: '/learning', label: 'Learning', icon: GraduationCap },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const bgClass = isHome && !scrolled
    ? 'bg-transparent'
    : 'bg-[var(--color-primary)] shadow-[0_2px_8px_rgba(0,0,0,0.15)]';

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${bgClass}`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between h-16 px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-white font-semibold text-lg no-underline">
          <Globe size={24} className="text-[var(--color-accent)]" />
          <span>PolarSphere</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-[var(--radius-md)] text-sm font-medium no-underline transition-colors duration-150 ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={16} />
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
                className="flex items-center gap-2 text-white/85 hover:text-white text-sm cursor-pointer bg-transparent border-none"
              >
                <User size={18} />
                <span>{user.username}</span>
                <ChevronDown size={14} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-[var(--color-surface)] rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)] border border-[var(--color-border)] py-1 z-50">
                  {(user.is_staff || user.is_superuser) && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm font-semibold text-[#168C91] hover:bg-[var(--color-muted)] no-underline border-b border-[var(--color-border)]"
                    >
                      Admin Control Center
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-[var(--color-foreground)] hover:bg-[var(--color-muted)] no-underline"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-[var(--color-foreground)] hover:bg-[var(--color-muted)] no-underline"
                  >
                    Profile
                  </Link>
                  <hr className="my-1 border-[var(--color-border)]" />
                  <button
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-[var(--color-destructive)] hover:bg-[var(--color-muted)] bg-transparent border-none cursor-pointer flex items-center gap-2"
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
                className="text-white/85 hover:text-white text-sm font-medium no-underline px-3 py-2"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="bg-[var(--color-secondary)] hover:bg-[#14797E] text-white text-sm font-medium px-4 py-2 rounded-[var(--radius-md)] no-underline transition-colors duration-200"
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
        <div className="lg:hidden bg-[var(--color-primary)] border-t border-white/10 px-6 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-white/80 hover:text-white hover:bg-white/10 text-sm no-underline"
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
          <hr className="border-white/10 my-2" />
          {user ? (
            <>
              <Link to="/dashboard" className="block px-3 py-2.5 text-white/80 text-sm no-underline hover:text-white">Dashboard</Link>
              <button onClick={logout} className="w-full text-left px-3 py-2.5 text-red-300 text-sm bg-transparent border-none cursor-pointer">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-3 py-2.5 text-white/80 text-sm no-underline hover:text-white">Sign in</Link>
              <Link to="/register" className="block px-3 py-2.5 bg-[var(--color-secondary)] text-white text-sm text-center rounded-[var(--radius-md)] no-underline mt-2">Get started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
