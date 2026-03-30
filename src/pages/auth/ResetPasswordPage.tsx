import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPasswordStrength } from '../../lib/utils';
import { ROUTES } from '../../config/routes';
import './AuthPage.css';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { updatePassword, clearAuthError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }

    setLoading(true);
    setError(null);
    clearAuthError();
    try {
      await updatePassword(password);
      setSuccess(true);
      setTimeout(() => navigate(ROUTES.DASHBOARD), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo" onClick={() => navigate('/')}>
          <span className="logo-rage">RAGE</span><span className="logo-room">ROOM</span>
        </div>

        {success ? (
          <>
            <div className="verify-icon">✅</div>
            <h2>Password updated!</h2>
            <p className="auth-subtitle">Redirecting to dashboard...</p>
          </>
        ) : (
          <>
            <h2>Set new password</h2>
            <p className="auth-subtitle">Choose a strong password for your account.</p>
            {error && <div className="auth-error">{error}</div>}
            <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: 16 }}>
              <div className="form-group">
                <label>New password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
                {password && (
                  <div className="strength-bar">
                    <div className={`strength-fill s${strength.score}`} style={{ width: `${(strength.score / 4) * 100}%` }} />
                    <span className="strength-label">{strength.label}</span>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Confirm password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
              </div>
              <button type="submit" className="auth-btn primary" disabled={loading}>
                {loading ? 'Updating...' : 'Update password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
