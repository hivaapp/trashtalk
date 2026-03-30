import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../config/routes';

export default function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        height: '100vh',
        width: '100vw',
        background: 'var(--bg-primary)',
        display: 'flex',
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
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
}
