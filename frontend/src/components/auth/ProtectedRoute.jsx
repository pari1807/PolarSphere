import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthPromptModal from './AuthPromptModal';
import Landing from '../../pages/Landing';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#07131F] flex items-center justify-center text-cyan-300 font-mono text-sm">
        Verifying PolarSphere session...
      </div>
    );
  }

  if (!user) {
    const intendedPath = `${location.pathname}${location.search || ''}`;
    return (
      <>
        <Landing />
        <AuthPromptModal
          intendedPath={intendedPath}
          onClose={() => navigate('/', { replace: true })}
        />
      </>
    );
  }

  return children;
}
