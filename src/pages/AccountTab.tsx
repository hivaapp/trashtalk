import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AccountTab.css';

const LANGUAGES = [
  '🇺🇸 English (US)', '🇬🇧 English (UK)', '🇪🇸 Spanish', '🇲🇽 Spanish (Latin America)',
  '🇫🇷 French', '🇩🇪 German', '🇮🇹 Italian', '🇵🇹 Portuguese', '🇧🇷 Portuguese (Brazil)',
  '🇯🇵 Japanese', '🇰🇷 Korean', '🇨🇳 Chinese (Mandarin)', '🇮🇳 Hindi', '🇸🇦 Arabic',
  '🇷🇺 Russian', '🇹🇷 Turkish', '🇳🇱 Dutch', '🇸🇪 Swedish', '🇵🇱 Polish',
  '🇹🇭 Thai', '🇻🇳 Vietnamese', '🌐 Any language (surprise me!)',
];

export default function AccountTab() {
  const { profile, updateProfile } = useUser();
  const { logout, deleteAccount } = useAuth();
  const { success, info } = useToast();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.display_name || '');
  const [editEmail, setEditEmail] = useState(profile?.email || '');

  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [langSearch, setLangSearch] = useState('');

  const [deleteStep, setDeleteStep] = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const [showCancelFlow, setShowCancelFlow] = useState(false);
  const [cancelStep, setCancelStep] = useState(1);

  if (!profile) return null;

  const initial = (profile.display_name?.charAt(0) || 'U').toUpperCase();
  const filteredLangs = LANGUAGES.filter(l => l.toLowerCase().includes(langSearch.toLowerCase()));

  const handleSaveProfile = async () => {
    try {
      await updateProfile({ display_name: editName });
      setEditing(false);
      success('Profile updated', 'Your changes have been saved.');
    } catch (err) {
      info('Update failed');
    }
  };

  const handleLogout = async () => {
    await logout();
    info("You've been logged out", 'Rage again soon.');
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    navigate('/');
  };

  const handleLanguageSelect = async (lang: string) => {
    try {
      await updateProfile({ preferred_language: lang });
      setShowLangDropdown(false);
      info('Language preference updated');
    } catch (err) {
      info('Update failed');
    }
  };

  return (
    <div className="account-tab">
      <h1 className="dash-page-title">Account</h1>
      <p className="dash-page-subtitle">Your profile, your plan, your rules.</p>

      {/* ===== PROFILE SECTION ===== */}
      <div className="dash-section-card">
        <div className="dash-section-title">Profile</div>
        <div className="profile-top">
          <div className="profile-left">
            <div className="profile-avatar-lg">{initial}</div>
            <div className="profile-info">
              <span className="profile-name">{profile.display_name}</span>
              <span className="profile-email">{profile.email.replace(/(.{1})(.*)(@.*)/, '$1***$3')}</span>
              <span className="profile-since">Member since {profile.stats.member_since_formatted}</span>
            </div>
          </div>
          <button className={`btn-ghost-sm ${editing ? 'cancel-link' : ''}`} onClick={() => { setEditing(!editing); setEditName(profile.display_name); setEditEmail(profile.email); }}>
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {editing && (
          <div className="edit-fields">
            <div className="field-group">
              <label>Display name</label>
              <input type="text" value={editName} onChange={e => setEditName(e.target.value.slice(0, 20))} maxLength={20} />
              <span className="field-helper">This is how you appear to other ragers</span>
            </div>
            <div className="field-group">
              <label>Email address</label>
              <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} disabled />
              <span className="field-helper">Email cannot be changed currently</span>
            </div>
            <button className="btn-orange-sm" style={{ marginTop: 8 }} onClick={handleSaveProfile}>Save Changes</button>
          </div>
        )}
      </div>

      {/* ===== SUBSCRIPTION ===== */}
      <div className={`dash-section-card ${profile.plan === 'pro' ? 'pro-border' : ''}`}>
        <div className="dash-section-title">Subscription</div>
        <div className="sub-header">
          <div>
            <span className={`plan-badge-lg ${profile.plan}`}>{profile.plan === 'pro' ? 'PRO' : 'FREE'}</span>
            <h3 className="plan-name">{profile.plan === 'pro' ? 'Rager' : 'Venter'}</h3>
            <span className="plan-price">{profile.plan === 'pro' ? '$4.99/month' : '$0/month'}</span>
          </div>
          {profile.plan === 'free' ? (
            <button className="btn-orange-sm" onClick={() => updateProfile({ plan: 'pro' } as any)}>Upgrade to Rager</button>
          ) : (
            <button className="btn-ghost-sm" onClick={() => setShowCancelFlow(true)}>Manage Subscription</button>
          )}
        </div>

        <div className="sub-divider" />

        {/* Features list */}
        <div className="features-list">
          {[
            { label: 'Daily Calls', free: 'Unlimited', pro: 'Unlimited ✓' },
            { label: 'Call Duration', free: '5 min max', pro: '30 min max ✓' },
            { label: 'Matching', free: 'Random only', pro: 'Random + Priority ✓' },
            { label: 'Rematch', free: '🔒 Pro only', pro: 'Available ✓' },
            { label: 'Priority Queue', free: '🔒 Pro only', pro: 'Available ✓' },
            { label: 'Rage Stats', free: '🔒 Pro only', pro: 'Available ✓' },
          ].map((f, i) => (
            <div key={i} className="feature-row">
              <span className="feature-label">{f.label}</span>
              <span className={`feature-value ${profile.plan === 'pro' ? 'unlocked' : f.free.includes('🔒') ? 'locked' : ''}`}>
                {profile.plan === 'pro' ? f.pro : f.free}
              </span>
            </div>
          ))}
        </div>

        {profile.plan === 'free' && (
          <div className="upgrade-banner">
            <div className="upgrade-banner-text">
              <h4>Unlock the full experience</h4>
              <p>Longer calls. Rematches. Priority queue. Rage Stats. All for $4.99/mo.</p>
            </div>
            <button className="btn-orange-sm" onClick={() => updateProfile({ plan: 'pro' } as any)}>Go Pro</button>
          </div>
        )}
      </div>

      {/* ===== CALLER PREFERENCES ===== */}
      <div className="dash-section-card">
        <div className="dash-section-title">Caller Preferences</div>
        <p className="section-desc">Customize your roasting experience.</p>

        {/* Language dropdown */}
        <div className="pref-row">
          <div className="pref-left">
            <span className="pref-label">Preferred language</span>
            <span className="pref-desc">We'll try to match you with speakers of this language</span>
          </div>
          <div className="lang-dropdown-wrap">
            <button className="lang-trigger" onClick={() => setShowLangDropdown(!showLangDropdown)}>
              {profile.preferred_language || 'en-US'} <span>▼</span>
            </button>
            {showLangDropdown && (
              <div className="lang-dropdown">
                <input className="lang-search" placeholder="Search languages..." value={langSearch} onChange={e => setLangSearch(e.target.value)} />
                <div className="lang-list">
                  {filteredLangs.map(lang => (
                    <button key={lang} className={`lang-item ${lang.includes('surprise') ? 'adventurous' : ''}`} onClick={() => handleLanguageSelect(lang)}>
                      {lang}
                      {lang.includes('surprise') && <span className="adventurous-badge">ADVENTUROUS</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="lang-info">
          <span>ℹ️</span>
          <span>Language matching is best-effort. If no match is found in your preferred language, you may be matched with any available speaker.</span>
        </div>

        {/* Duration preference */}
        <div className="pref-row" style={{ marginTop: 24 }}>
          <div className="pref-left">
            <span className="pref-label">Default call length</span>
            <span className="pref-desc">Choose your default session length</span>
          </div>
          <div className="segmented-control">
            {([3, 5, 10] as const).map(dur => (
              <button
                key={dur}
                className={`seg-btn ${profile.default_call_duration === dur ? 'active' : ''} ${dur === 10 && profile.plan === 'free' ? 'locked' : ''}`}
                onClick={() => { if (dur !== 10 || profile.plan === 'pro') updateProfile({ default_call_duration: dur }); }}
              >
                {dur} min {dur === 10 && profile.plan === 'free' && '🔒'}
              </button>
            ))}
          </div>
        </div>

        {/* Auto-rematch toggle */}
        <div className="pref-row" style={{ marginTop: 24 }}>
          <div className="pref-left">
            <span className="pref-label">Auto-rematch {profile.plan === 'free' && '🔒'}</span>
            <span className="pref-desc">Automatically offer a rematch if both parties rate 4+ flames</span>
          </div>
          <div
            className={`toggle-switch ${profile.auto_rematch ? 'on' : ''} ${profile.plan === 'free' ? 'disabled' : ''}`}
            onClick={() => { if (profile.plan === 'pro') updateProfile({ auto_rematch: !profile.auto_rematch }); }}
          >
            <div className="toggle-handle" />
          </div>
        </div>
      </div>

      {/* ===== NOTIFICATIONS ===== */}
      <div className="dash-section-card">
        <div className="dash-section-title">Notifications</div>
        {[
          { key: 'push_notifications', label: 'Push notifications', desc: 'Get notified when the queue is hot' },
          { key: 'email_updates', label: 'Email updates', desc: 'Product updates and new features' },
          { key: 'marketing_emails', label: 'Marketing emails', desc: 'Promotions and special offers' },
        ].map(n => (
          <div key={n.key} className="notif-row">
            <div className="pref-left">
              <span className="pref-label">{n.label}</span>
              <span className="pref-desc">{n.desc}</span>
            </div>
            <div
              className={`toggle-switch ${profile[n.key as keyof typeof profile] ? 'on' : ''}`}
              onClick={() => updateProfile({ [n.key]: !profile[n.key as keyof typeof profile] })}
            >
              <div className="toggle-handle" />
            </div>
          </div>
        ))}
      </div>

      {/* ===== DANGER ZONE ===== */}
      <div className="dash-section-card danger-card">
        <div className="dash-section-title danger-title">Danger Zone</div>

        <div className="danger-row">
          <div className="pref-left">
            <span className="pref-label">Log out</span>
            <span className="pref-desc">Sign out of your RageRoom account on this device</span>
          </div>
          <button className="btn-danger-ghost" onClick={handleLogout}>Log out</button>
        </div>

        <div className="danger-divider" />

        <div className="danger-row">
          <div className="pref-left">
            <span className="pref-label danger-text">Delete account</span>
            <span className="pref-desc">Permanently delete your account and all associated data. This action cannot be undone.</span>
          </div>
          <button className="btn-danger-ghost" onClick={() => setDeleteStep(1)}>Delete Account</button>
        </div>
      </div>

      {/* App version */}
      <div className="app-version">
        <p>RageRoom v1.0.0 · Made with frustration and love</p>
        <p><a href="#" className="link-orange">Report a bug</a> · <a href="#" className="link-orange">Give feedback</a></p>
      </div>

      {/* ===== DELETE MODALS ===== */}
      {deleteStep > 0 && (
        <>
          <div className="modal-backdrop" onClick={() => setDeleteStep(0)} />
          <div className="delete-modal">
            <button className="modal-close" onClick={() => setDeleteStep(0)}>×</button>

            {deleteStep === 1 && (
              <>
                <div className="delete-icon">⚠️</div>
                <h2>Delete your account?</h2>
                <p className="delete-warn">This will permanently delete:</p>
                <ul className="delete-list">
                  <li>✗ Your account and profile</li>
                  <li>✗ All call history and ratings</li>
                  <li>✗ Your subscription (if active — no refunds)</li>
                  <li>✗ Any matched connections</li>
                  <li>✗ All preferences and settings</li>
                </ul>
                <div className="delete-alert">
                  <span>⚠️</span>
                  <strong>This action is irreversible. All your data will be permanently erased.</strong>
                </div>
                <button className="btn-safe" onClick={() => setDeleteStep(0)}>Cancel</button>
                <button className="btn-delete-link" onClick={() => setDeleteStep(2)}>Continue with deletion</button>
              </>
            )}

            {deleteStep === 2 && (
              <>
                <h2>Type to confirm</h2>
                <p className="delete-warn">To confirm deletion, type <strong style={{ color: 'var(--error)', fontFamily: 'JetBrains Mono, monospace' }}>DELETE</strong> below:</p>
                <input
                  className="delete-input"
                  placeholder="Type DELETE to confirm"
                  value={deleteConfirm}
                  onChange={e => setDeleteConfirm(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                  <button className="btn-ghost-sm" onClick={() => setDeleteStep(0)}>Cancel</button>
                  <button
                    className="btn-delete-confirm"
                    disabled={deleteConfirm.toLowerCase() !== 'delete'}
                    onClick={() => setDeleteStep(3)}
                  >Permanently Delete Account</button>
                </div>
              </>
            )}

            {deleteStep === 3 && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.5 }}>💔</div>
                <h2 style={{ color: 'var(--text-secondary)' }}>Account deleted</h2>
                <p className="delete-warn">Your data has been permanently removed. We're sorry to see you go.</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>If you ever want to come back, you're always welcome. Just sign up again.</p>
                <button className="btn-ghost-sm" onClick={handleDeleteAccount}>Return to homepage</button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ===== CANCEL SUBSCRIPTION ===== */}
      {showCancelFlow && (
        <>
          <div className="modal-backdrop" onClick={() => setShowCancelFlow(false)} />
          <div className="cancel-modal">
            <button className="modal-close" onClick={() => setShowCancelFlow(false)}>×</button>

            {cancelStep === 1 && (
              <>
                <h2>Are you sure?</h2>
                <p className="cancel-text">If you cancel, you'll lose access to these features at the end of your billing period:</p>
                <ul className="cancel-list">
                  <li>✗ Extended call duration (30 min)</li>
                  <li>✗ Rematch capability</li>
                  <li>✗ Priority queue matching</li>
                  <li>✗ Rage Stats</li>
                  <li>✗ Early access to features</li>
                </ul>
                <div className="retention-box">
                  <h4>What if we gave you 50% off?</h4>
                  <p>$2.49/mo for the next 3 months. Same features. Half the price.</p>
                  <button className="btn-orange-sm">Keep Pro at $2.49/mo</button>
                </div>
                <button className="btn-orange-sm" style={{ width: '100%', marginTop: 16 }} onClick={() => setShowCancelFlow(false)}>Keep my subscription</button>
                <button className="btn-delete-link" onClick={() => setCancelStep(2)}>Cancel anyway</button>
              </>
            )}

            {cancelStep === 2 && (
              <>
                <h2>Help us understand</h2>
                <p className="cancel-text">Why are you canceling? (Optional but helpful)</p>
                <div className="report-options">
                  {['Too expensive', 'Not using it enough', "Don't like the experience", 'Found an alternative', 'Technical issues', 'Other'].map(opt => (
                    <label key={opt} className="report-option">
                      <div className="radio-circle"><div className="radio-dot" /></div>
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                <button className="btn-cancel-confirm" onClick={() => { setCancelStep(3); updateProfile({ plan: 'free' } as any); }}>Confirm Cancellation</button>
              </>
            )}

            {cancelStep === 3 && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 16, color: 'var(--text-secondary)' }}>✓</div>
                <h2 style={{ color: 'var(--text-secondary)' }}>Subscription canceled</h2>
                <p className="cancel-text">You'll keep Pro access until the end of your billing period. After that, you'll revert to the free Venter plan.</p>
                <button className="btn-ghost-sm" onClick={() => { setShowCancelFlow(false); setCancelStep(1); }}>Close</button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
