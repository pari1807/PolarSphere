import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Globe2, LayoutDashboard, BookOpen, Users, Calendar,
  UserCog, FileText, BarChart3, Activity, LogOut,
  ExternalLink, ShieldCheck, Menu, X, Library, Database
} from 'lucide-react';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Mission Control', icon: LayoutDashboard },
  { to: '/admin/research-library', label: 'Research Library (DOIs)', icon: Library },
  { to: '/admin/climate-datasets', label: 'Dataset Catalogue', icon: Database },
  { to: '/admin/research', label: 'Manuscripts (PDF)', icon: BookOpen },
  { to: '/admin/communities', label: 'Communities & Mod', icon: Users },
  { to: '/admin/events', label: 'Events Portal', icon: Calendar },
  { to: '/admin/users', label: 'Users Directory', icon: UserCog },
  { to: '/admin/content', label: 'Content Studio', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/health', label: 'API & System Health', icon: Activity },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const currentItem = ADMIN_NAV.find(n => location.pathname.startsWith(n.to)) || ADMIN_NAV[0];

  return (
    <div className="min-h-screen flex bg-[#07131F] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#0B1C2D] border-r border-white/10 flex flex-col transition-transform duration-200 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 text-white font-bold text-base no-underline">
            <Globe2 size={22} className="text-cyan-400" />
            <div>
              <div className="leading-none">PolarSphere</div>
              <div className="text-[10px] font-mono text-cyan-400 tracking-wider mt-0.5">ADMIN CONTROL</div>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white cursor-pointer">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium no-underline transition-colors ${
                  active
                    ? 'bg-[#168C91] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-cyan-300 hover:bg-white/5 no-underline"
          >
            <span>Public Website</span>
            <ExternalLink size={13} />
          </Link>
          <a
            href="/admin/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 no-underline"
          >
            <span>Django Database Admin</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="h-16 bg-[#0B1C2D]/90 backdrop-blur-md border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-300 hover:text-white cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight">{currentItem.label}</h2>
              <p className="text-[11px] font-mono text-slate-400 hidden sm:block">PolarSphere Operations & Science Management</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono">
              <ShieldCheck size={14} />
              <span>{user?.username} (Clearance: Admin)</span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 text-xs text-slate-200 hover:text-red-300 cursor-pointer transition-colors"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </header>

        {/* Active Admin Page */}
        <main className="flex-1 p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
