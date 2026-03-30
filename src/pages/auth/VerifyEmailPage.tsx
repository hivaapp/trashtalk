import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../config/routes';
import './AuthPage.css';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      setVerified(true);
      setTimeout(() => navigate(ROUTES.DASHBOARD), 2000);
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo" onClick={() => navigate('/')}>
          <span className="logo-rage">RAGE</span><span className="logo-room">ROOM</span>
        </div>

        {verified ? (
          <>
            <div className="verify-icon">🔥</div>
            <h2>You're in!</h2>
            <p className="auth-subtitle">Email verified. Redirecting to dashboard...</p>
          </>
        ) : (
          <>
            <div className="verify-icon">📧</div>
            <h2>Verify your email</h2>
            <p className="auth-subtitle">Click the link in your email to activate your account.</p>
            <p className="auth-subtitle">Once verified, this page will update automatically.</p>
            <button className="auth-btn secondary" onClick={() => navigate('/?auth=login')} style={{ marginTop: 24 }}>
              Go to login
            </button>
          </>
        )}
      </div>
    </div>
  );
}
