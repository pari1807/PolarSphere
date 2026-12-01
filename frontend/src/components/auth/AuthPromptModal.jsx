import { Link, useNavigate } from 'react-router-dom';
import { Lock, X, LogIn, UserPlus, Globe2 } from 'lucide-react';
import { sanitizeRedirectPath } from '../../utils/authRedirect';

export default function AuthPromptModal({ intendedPath, onClose }) {
  const navigate = useNavigate();
  const safeTarget = sanitizeRedirectPath(intendedPath);
  const displayTarget = intendedPath && intendedPath.startsWith('/') ? intendedPath : null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B14]/85 backdrop-blur-md px-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-gate-title"
    >
      <div className="relative max-w-md w-full bg-[#0B1C2D] border border-cyan-500/30 rounded-2xl p-8 shadow-2xl text-slate-100">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close authentication prompt"
          className="absolute top-4 right-4 text-slate-400 hover:text-white bg-transparent border-none cursor-pointer p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X size={18} />
        </button>

        <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-4 text-cyan-300">
          <Lock size={22} />
        </div>

        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-cyan-400 mb-2">
            <Globe2 size={12} /> PolarSphere Member Access
          </span>
          <h2 id="auth-gate-title" className="text-2xl font-bold text-white mb-2">
            Unlock the PolarSphere experience
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Sign in or create a free account to explore research resources, climate datasets,
            scientific communities and advanced climate analysis tools.
          </p>
          {displayTarget && (
            <p className="mt-3 text-[11px] font-mono text-cyan-300/90 bg-[#07131F] border border-white/10 rounded-lg py-1.5 px-3 inline-block">
              Requested feature: {displayTarget}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <Link
            to="/login"
            state={{ from: safeTarget }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold text-sm flex items-center justify-center gap-2 no-underline transition-colors"
          >
            <LogIn size={16} />
            Sign In
          </Link>

          <Link
            to="/register"
            state={{ from: safeTarget }}
            className="w-full py-2.5 px-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 no-underline transition-colors"
          >
            <UserPlus size={16} />
            Create Account
          </Link>

          <button
            type="button"
            onClick={handleClose}
            className="w-full py-2 px-4 rounded-lg bg-transparent hover:bg-white/5 text-slate-400 hover:text-slate-200 text-xs font-medium border-none cursor-pointer transition-colors"
          >
            Maybe Later — Return to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
