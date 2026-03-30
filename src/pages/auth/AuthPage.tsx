import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateEmail, getPasswordStrength, validateDisplayName } from '../../lib/utils';
import { ROUTES } from '../../config/routes';
import './AuthPage.css';

export default function AuthPage({ tab }: { tab: 'login' | 'signup' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');
  const {
    signIn, signUp, authError, clearAuthError, isAuthenticated,
  } = useAuth();

  const [activeTab, setActiveTab] = useState(tab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showVerify, setShowVerify] = useState(false);

  useEffect(() => { setActiveTab(tab); }, [tab]);
  useEffect(() => { clearAuthError(); setLocalError(null); }, [activeTab, clearAuthError]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) navigate(redirect || ROUTES.DASHBOARD, { replace: true });
  }, [isAuthenticated, navigate, redirect]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) { setLocalError('Enter a valid email'); return; }
    if (!password) { setLocalError('Enter your password'); return; }

    setLoading(true);
    setLocalError(null);
    try {
      await signIn(email, password);
      navigate(redirect || ROUTES.DASHBOARD);
    } catch {
      // authError is set by context
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateDisplayName(displayName);
    if (nameErr) { setLocalError(nameErr); return; }
    if (!validateEmail(email)) { setLocalError('Enter a valid email'); return; }
    const strength = getPasswordStrength(password);
    if (strength.score < 2) { setLocalError('Password must be at least 8 characters'); return; }
    if (!agreeTerms) { setLocalError('You must agree to the terms'); return; }

    setLoading(true);
    setLocalError(null);
    try {
      await signUp(displayName, email, password);
      setShowVerify(true);
    } catch {
      // authError is set by context
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(password);
  const error = localError || authError;

  if (showVerify) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo" onClick={() => navigate('/')}>
            <span className="logo-rage">RAGE</span><span className="logo-room">ROOM</span>
          </div>
          <div className="verify-icon">📧</div>
          <h2>Check your inbox</h2>
          <p className="auth-subtitle">We sent a verification link to <strong>{email}</strong></p>
          <p className="auth-subtitle">Click the link to activate your account.</p>
          <button className="auth-btn secondary" onClick={() => setShowVerify(false)}>
            ← Back to sign up
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo" onClick={() => navigate('/')}>
          <span className="logo-rage">RAGE</span><span className="logo-room">ROOM</span>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => { setActiveTab('login'); navigate(ROUTES.LOGIN + (redirect ? `?redirect=${redirect}` : ''), { replace: true }); }}
          >
            Log in
          </button>
          <button
            className={`auth-tab ${activeTab === 'signup' ? 'active' : ''}`}
            onClick={() => { setActiveTab('signup'); navigate(ROUTES.SIGNUP + (redirect ? `?redirect=${redirect}` : ''), { replace: true }); }}
          >
            Sign up
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {activeTab === 'login' ? (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rage@email.com" autoComplete="email" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
            </div>
            <button type="submit" className="auth-btn primary" disabled={loading}>
              {loading ? 'Logging in...' : 'Log in'}
            </button>
            <button type="button" className="auth-link" onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}>
              Forgot password?
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="auth-form">
            <div className="form-group">
              <label>Display name</label>
              <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="RageKing42" autoComplete="username" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rage@email.com" autoComplete="email" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
              {password && (
                <div className="strength-bar">
                  <div className={`strength-fill s${strength.score}`} style={{ width: `${(strength.score / 4) * 100}%` }} />
                  <span className="strength-label">{strength.label}</span>
                </div>
              )}
            </div>
            <label className="terms-check">
              <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />
              <span>I agree to the <a href="#" onClick={(e) => e.stopPropagation()}>Terms</a> and <a href="#" onClick={(e) => e.stopPropagation()}>Privacy Policy</a></span>
            </label>
            <button type="submit" className="auth-btn primary" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
