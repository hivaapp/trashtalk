import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateEmail } from '../../lib/utils';
import './AuthPage.css';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { resetPassword, authError, clearAuthError } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) return;
    setLoading(true);
    clearAuthError();
    try {
      await resetPassword(email);
      setSent(true);
    } catch { /* authError set by context */ }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo" onClick={() => navigate('/')}>
          <span className="logo-rage">RAGE</span><span className="logo-room">ROOM</span>
        </div>

        {sent ? (
          <>
            <div className="verify-icon">📬</div>
            <h2>Check your inbox</h2>
            <p className="auth-subtitle">We sent a password reset link to <strong>{email}</strong></p>
            <button className="auth-btn secondary" onClick={() => setSent(false)} style={{ marginTop: 16 }}>
              Try a different email
            </button>
          </>
        ) : (
          <>
            <h2>Reset your password</h2>
            <p className="auth-subtitle">Enter your email and we'll send you a reset link.</p>
            {authError && <div className="auth-error">{authError}</div>}
            <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: 16 }}>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rage@email.com" autoComplete="email" />
              </div>
              <button type="submit" className="auth-btn primary" disabled={loading}>
                {loading ? 'Sending...' : 'Send reset link'}
              </button>
            </form>
          </>
        )}
        <button className="auth-link" onClick={() => navigate('/?auth=login')} style={{ marginTop: 24, display: 'block', textAlign: 'center' }}>
          ← Back to login
        </button>
      </div>
    </div>
  );
}
