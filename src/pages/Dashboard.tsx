import { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import './Dashboard.css';

export default function Dashboard() {
  const { signOut } = useAuth();
  const { profile } = useUser();
  const { info } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const currentTab = location.pathname.includes('/history') ? 'history'
    : location.pathname.includes('/account') ? 'account'
    : 'home';

  const handleLogout = async () => {
    info("You've been logged out", 'Rage again soon.');
    await signOut();
  };

  const displayName = profile?.display_name || 'Rager';
  const plan = profile?.plan || 'free';
  const initial = displayName.charAt(0).toUpperCase();
  const callsToday = profile?.today?.calls_made ?? 0;
  const totalTime = profile?.today?.total_minutes_formatted ?? '0m 0s';
  const avgRating = profile?.today?.avg_rating ?? 0;

  return (
    <div className="dash-layout">
      {/* == DESKTOP SIDEBAR == */}
      <aside className="dash-sidebar">
        <div className="sidebar-top">
          <div className="dash-logo">
            <span className="logo-rage">Rage</span><span className="logo-room">Room</span>
          </div>

          <nav className="sidebar-nav">
            <button className={`nav-item ${currentTab === 'home' ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              <span>Home</span>
            </button>
            <button className={`nav-item ${currentTab === 'history' ? 'active' : ''}`} onClick={() => navigate('/dashboard/history')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>History</span>
            </button>
            <button className={`nav-item ${currentTab === 'account' ? 'active' : ''}`} onClick={() => navigate('/dashboard/account')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              <span>Account</span>
            </button>
          </nav>

          <div className="sidebar-divider" />

          <div className="sidebar-stats">
            <div className="stats-title">TODAY'S STATS</div>
            <div className="stat-row">🎙 <span className="stat-label">Calls made:</span><span className="stat-value">{callsToday}</span></div>
            <div className="stat-row">⏱ <span className="stat-label">Total time:</span><span className="stat-value">{totalTime}</span></div>
            <div className="stat-row">🔥 <span className="stat-label">Avg rating:</span><span className="stat-value">{avgRating > 0 ? `${avgRating.toFixed(1)} / 5` : '—'}</span></div>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="user-chip" onClick={() => setShowUserMenu(!showUserMenu)}>
            <div className="user-avatar">{initial}</div>
            <div className="user-info">
              <span className="user-name">{displayName}</span>
              <span className={`plan-badge ${plan}`}>{plan === 'pro' ? 'PRO' : 'FREE'}</span>
            </div>
            <button className="user-dots">⋮</button>
          </div>

          {showUserMenu && (
            <div className="user-dropdown" onMouseLeave={() => setShowUserMenu(false)}>
              <button className="dd-item" onClick={() => { setShowUserMenu(false); navigate('/dashboard/account'); }}>Account Settings</button>
              <div className="dd-divider" />
              <button className="dd-item danger" onClick={handleLogout}>
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* == MOBILE TOP BAR == */}
      <header className="dash-topbar">
        <div className="dash-topbar-logo">
          <span className="logo-rage">Rage</span><span className="logo-room">Room</span>
        </div>
        <div className="dash-topbar-avatar" onClick={() => setShowUserMenu(!showUserMenu)}>
          {initial}
        </div>
        {showUserMenu && (
          <div className="user-dropdown mobile" onMouseLeave={() => setShowUserMenu(false)}>
            <button className="dd-item" onClick={() => { setShowUserMenu(false); navigate('/dashboard/account'); }}>Account Settings</button>
            <div className="dd-divider" />
            <button className="dd-item danger" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </header>

      {/* == MAIN CONTENT == */}
      <main className="dash-main">
        <Outlet />
      </main>

      {/* == MOBILE BOTTOM TAB BAR == */}
      <nav className="dash-bottombar">
        <button className={`tab-btn ${currentTab === 'home' ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>Home</span>
        </button>
        <button className={`tab-btn ${currentTab === 'history' ? 'active' : ''}`} onClick={() => navigate('/dashboard/history')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          <span>History</span>
        </button>
        <button className={`tab-btn ${currentTab === 'account' ? 'active' : ''}`} onClick={() => navigate('/dashboard/account')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Account</span>
        </button>
      </nav>
    </div>
  );
}
