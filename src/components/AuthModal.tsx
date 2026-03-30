import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import './AuthModal.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultTab?: 'login' | 'signup';
}

export default function AuthModal({ isOpen, onClose, onSuccess, defaultTab = 'signup' }: Props) {
  const { signIn, signUp, resetPassword, authIntent } = useAuth();
  const [tab, setTab] = useState<'login' | 'signup'>(defaultTab);
  const [view, setView] = useState<'auth' | 'forgot' | 'forgot-sent' | 'verify'>('auth');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shakeBtn, setShakeBtn] = useState(false);

  // Sign up fields
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');

  // OTP verification (removed)
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => { setTab(defaultTab); }, [defaultTab, isOpen]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const t = setTimeout(() => setResendCooldown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendCooldown]);

  // Password strength
  const getStrength = (pw: string) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9!@#$%^&*]/.test(pw)) score++;
    if (pw.length >= 12) score++;
    return score;
  };

  const strength = getStrength(password);
  const strengthLabels = ['', 'Weak — like your roasts will be', 'Getting there', 'Solid', 'Unroastable'];
  const strengthColors = ['', 'var(--error)', 'var(--warning)', '#FFD700', 'var(--success)'];
  const strengthWidths = [0, 25, 50, 75, 100];

  const tagline = authIntent === 'upgrade'
    ? 'Sign in to unlock Rager mode'
    : authIntent === 'call'
      ? 'Sign in to start roasting'
      : 'Welcome back to the chaos';

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (!displayName || !email || password.length < 8 || !terms) return;
    setLoading(true);
    setError('');
    try {
      await signUp(displayName, email, password);
      setView('verify');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setShakeBtn(true);
      setTimeout(() => setShakeBtn(false), 400);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    setLoading(true);
    setError('');
    try {
      await signIn(loginEmail, loginPassword);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please try again.');
      setShakeBtn(true);
      setTimeout(() => setShakeBtn(false), 400);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setLoading(true);
    setError('');
    try {
      await resetPassword(forgotEmail);
      setView('forgot-sent');
    } catch (err: any) {
      setError(err.message || 'Error sending reset link');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="auth-backdrop" onClick={onClose} />

      {/* Modal */}
      <div className="auth-modal">
        {/* Close / Back */}
        {view === 'auth' ? (
          <button className="auth-close" onClick={onClose}>×</button>
        ) : (
          <button className="auth-back" onClick={() => setView('auth')}>
            ← Back
          </button>
        )}

        {/* Logo */}
        <div className="auth-logo">
          <span className="auth-logo-rage">Rage</span><span className="auth-logo-room">Room</span>
        </div>
        <p className="auth-tagline">{tagline}</p>

        {/* === AUTH VIEW === */}
        {view === 'auth' && (
          <>
            {/* Tab Switcher */}
            <div className="auth-tabs">
              <div className={`auth-tab-bg`} style={{ transform: tab === 'login' ? 'translateX(0)' : 'translateX(100%)' }} />
              <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>Log In</button>
              <button className={`auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => { setTab('signup'); setError(''); }}>Sign Up</button>
            </div>

            {/* Social Auth */}
            <button className="social-btn google">
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Continue with Google
            </button>
            <button className="social-btn apple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.52-3.23 0-1.44.62-2.2.44-3.06-.4C3.79 16.17 4.36 9.53 8.73 9.28c1.25.07 2.12.72 2.85.76.73-.15 2.17-.88 3.47-.74.59.03 2.24.24 3.3 1.79-3.03 1.87-2.32 5.53.7 6.73-.56 1.4-1.2 2.77-2 4.46zM12.04 9.24c-.14-2.63 2.05-4.88 4.45-5.24.35 2.77-2.5 5.37-4.45 5.24z"/></svg>
              Continue with Apple
            </button>

            {/* Divider */}
            <div className="auth-divider"><span>or</span></div>

            {/* === SIGNUP FORM === */}
            {tab === 'signup' && (
              <form onSubmit={handleSignup} className="auth-form">
                {/* Display Name */}
                <div className="field-group">
                  <div className="field-label-row">
                    <label>Display name</label>
                    <span className={`char-count ${displayName.length > 20 ? 'over' : ''}`}>{displayName.length}/20</span>
                  </div>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value.slice(0, 20))}
                    placeholder="What should strangers call you?"
                    maxLength={20}
                  />
                  <span className="field-helper">This is how you'll appear to other ragers</span>
                </div>

                {/* Email */}
                <div className="field-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>

                {/* Password */}
                <div className="field-group">
                  <label>Password</label>
                  <div className="input-pw-wrap">
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                    />
                    <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)}>
                      {showPw ? '🙈' : '👁️'}
                    </button>
                  </div>

                  {/* Strength bar */}
                  {password.length > 0 && (
                    <div className="strength-section">
                      <div className="strength-bar-track">
                        <div className="strength-bar-fill" style={{ width: `${strengthWidths[strength]}%`, background: strengthColors[strength] }} />
                      </div>
                      <span className="strength-label" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</span>

                      <div className="pw-reqs">
                        <div className={`pw-req ${password.length >= 8 ? 'met' : ''}`}>
                          {password.length >= 8 ? '✓' : '✗'} 8+ characters
                        </div>
                        <div className={`pw-req ${/[A-Z]/.test(password) ? 'met' : ''}`}>
                          {/[A-Z]/.test(password) ? '✓' : '✗'} One uppercase letter
                        </div>
                        <div className={`pw-req ${/[0-9!@#$%^&*]/.test(password) ? 'met' : ''}`}>
                          {/[0-9!@#$%^&*]/.test(password) ? '✓' : '✗'} One number or symbol
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Terms */}
                <label className="auth-checkbox-label">
                  <div className={`auth-checkbox ${terms ? 'checked' : ''}`} onClick={() => setTerms(!terms)}>
                    {terms && <span className="auth-check-mark">✓</span>}
                  </div>
                  <span>I agree to the <a href="#" className="link-orange">Terms of Service</a> and <a href="#" className="link-orange">Privacy Policy</a> and consent to consensual verbal sparring</span>
                </label>

                {/* Submit */}
                <button
                  type="submit"
                  className={`auth-submit ${shakeBtn ? 'shake' : ''}`}
                  disabled={loading || !displayName || !email || password.length < 8 || !terms}
                >
                  {loading ? <div className="auth-spinner" /> : 'Create Account'}
                </button>

                {error && (
                  <div className="auth-error-banner">
                    <span>⚠</span>{error}
                  </div>
                )}

                <p className="auth-switch">Already have an account? <button type="button" className="link-orange" onClick={() => setTab('login')}>Log in</button></p>
              </form>
            )}

            {/* === LOGIN FORM === */}
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="auth-form">
                <div className="field-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>

                <div className="field-group">
                  <label>Password</label>
                  <div className="input-pw-wrap">
                    <input
                      type={showLoginPw ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                    <button type="button" className="pw-toggle" onClick={() => setShowLoginPw(!showLoginPw)}>
                      {showLoginPw ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                <div className="login-extras">
                  <label className="auth-checkbox-label small">
                    <div className={`auth-checkbox small ${rememberMe ? 'checked' : ''}`} onClick={() => setRememberMe(!rememberMe)}>
                      {rememberMe && <span className="auth-check-mark">✓</span>}
                    </div>
                    <span>Remember me</span>
                  </label>
                  <button type="button" className="link-orange" onClick={() => setView('forgot')}>Forgot password?</button>
                </div>

                <button
                  type="submit"
                  className={`auth-submit ${shakeBtn ? 'shake' : ''}`}
                  disabled={loading || !loginEmail || !loginPassword}
                >
                  {loading ? <div className="auth-spinner" /> : 'Log In'}
                </button>

                {error && (
                  <div className="auth-error-banner">
                    <span>⚠</span>{error}
                  </div>
                )}

                <p className="auth-switch">Don't have an account? <button type="button" className="link-orange" onClick={() => setTab('signup')}>Sign up</button></p>
              </form>
            )}
          </>
        )}

        {/* === FORGOT PASSWORD === */}
        {view === 'forgot' && (
          <form onSubmit={handleForgot} className="auth-form" style={{ marginTop: 32 }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div className="forgot-icon">🔒</div>
              <h2 className="forgot-title">Reset your password</h2>
              <p className="forgot-subtitle">Enter your email and we'll send you a reset link</p>
            </div>
            <div className="field-group">
              <label>Email</label>
              <input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="your@email.com" />
            </div>
            <button type="submit" className="auth-submit" disabled={loading || !forgotEmail}>
              {loading ? <div className="auth-spinner" /> : 'Send Reset Link'}
            </button>
            <button type="button" className="link-orange" onClick={() => setView('auth')} style={{ display: 'block', margin: '16px auto 0', fontSize: 14 }}>← Back to login</button>
          </form>
        )}

        {/* === FORGOT SENT === */}
        {view === 'forgot-sent' && (
          <div className="auth-form" style={{ textAlign: 'center', marginTop: 32 }}>
            <div className="forgot-icon">✉️</div>
            <h2 className="forgot-title">Check your inbox</h2>
            <p className="forgot-subtitle">We've sent a password reset link to {forgotEmail}. It expires in 15 minutes.</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 16 }}>Didn't receive it? Check spam or <button className="link-orange" onClick={() => setView('forgot')}>try again</button>.</p>
            <button className="auth-submit ghost" onClick={() => { setView('auth'); setTab('login'); }} style={{ marginTop: 24 }}>Back to Login</button>
          </div>
        )}

        {/* === EMAIL VERIFICATION === */}
        {view === 'verify' && (
          <div className="auth-form" style={{ textAlign: 'center', marginTop: 32 }}>
            <div className="verify-icon">✉️<span className="verify-pulse" /></div>
            <h2 className="forgot-title">Check your inbox</h2>
            <p className="forgot-subtitle">We've sent a verification link to <strong>{email}</strong>. Click the link to activate your account.</p>

            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 24 }}>
              Didn't receive it? Check your spam folder or <button className="link-orange" onClick={() => setView('auth')}>try again</button>.
            </p>

            <button className="auth-submit ghost" onClick={onClose} style={{ marginTop: 24 }}>
              Close
            </button>
          </div>
        )}
      </div>
    </>
  );
}
