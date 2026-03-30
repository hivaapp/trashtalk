import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{
        height: '100vh',
        width: '100vw',
        background: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          display: 'flex',
          fontSize: '32px',
          fontFamily: 'Clash Display, sans-serif',
          fontWeight: 700,
          letterSpacing: '-0.03em',
        }}>
          <span style={{ color: 'var(--accent-primary)' }}>RAGE</span>
          <span style={{ color: '#FFFFFF' }}>ROOM</span>
        </div>
        <div style={{
          width: '160px',
          height: '2px',
          background: 'var(--border-subtle)',
          marginTop: '16px',
          borderRadius: '2px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: '40%',
            background: 'var(--accent-primary)',
            borderRadius: '2px',
            animation: 'loadSlide 1.2s ease-in-out infinite',
          }} />
        </div>
        <style>{`
          @keyframes loadSlide {
            0% { transform: translateX(-100%); }
            50% { transform: translateX(150%); }
            100% { transform: translateX(-100%); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/?auth=login&redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return <Outlet />;
}
