import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useQueue } from '../context/QueueContext';
import { useStats } from '../context/StatsContext';
import { useToast } from '../context/ToastContext';
import { getGreetingMessage, checkMicPermission } from '../lib/utils';
import UpgradeModal from '../components/UpgradeModal';
import type { CallSession } from '../types';
import './HomeTab.css';

export default function HomeTab() {
  const { profile, isLoading: isUserLoading } = useUser();
  const { joinQueue } = useQueue();
  const { stats, isLoading: isStatsLoading } = useStats();
  const { error: toastError } = useToast();
  const navigate = useNavigate();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [recentCalls, setRecentCalls] = useState<CallSession[]>([]);

  // Mocked getCalls
  useEffect(() => {
    // ... same mock data as before ...
    setRecentCalls([
      {
        id: 'mock_1',
        stranger_name: 'Aggressive Onion',
        date_relative: '2 hours ago',
        duration_formatted: '4m 20s',
        my_rating: { rating: 5, feedback_tags: ['Funny'], created_at: '' },
        stranger_number: 1,
        started_at: '',
        ended_at: '',
        duration_seconds: 260,
        plan_used: 'free',
        plan_label: 'Free',
        max_duration_seconds: 300,
        queue_wait_seconds: 10,
        ended_by: 'user_a',
        ended_by_me: true,
        my_role: 'user_a',
        my_fire_reactions: 5,
        partner_fire_reactions: 3,
        is_rated: true,
        can_rematch: false
      },
      {
        id: 'mock_2',
        stranger_name: 'Spicy Cactus',
        date_relative: '5 hours ago',
        duration_formatted: '3m 15s',
        my_rating: { rating: 4, feedback_tags: ['Good'], created_at: '' },
        stranger_number: 2,
        started_at: '',
        ended_at: '',
        duration_seconds: 195,
        plan_used: 'free',
        plan_label: 'Free',
        max_duration_seconds: 300,
        queue_wait_seconds: 5,
        ended_by: 'user_b',
        ended_by_me: false,
        my_role: 'user_b',
        my_fire_reactions: 2,
        partner_fire_reactions: 8,
        is_rated: true,
        can_rematch: false
      }
    ] as CallSession[]);
  }, []);

  if (isUserLoading || isStatsLoading) {
    return (
      <div className="home-tab loading-state">
        <div className="skeleton-greeting" />
        <div className="skeleton-mood" />
        <div className="skeleton-card" />
        <div className="skeleton-section" />
      </div>
    );
  }

  if (!profile) return null;

  const queueCount = stats?.queue_count ?? 0;
  const avgWait = stats?.avg_wait_seconds ?? 0;
  const isLive = stats?.is_live ?? true;

  const handleCall = async () => {
    setConnecting(true);

    // Check microphone permission
    const hasMic = await checkMicPermission();
    if (!hasMic) {
      toastError('Microphone needed', 'Allow microphone access to start a call.');
      setConnecting(false);
      return;
    }

    try {
      await joinQueue();
      navigate('/call');
    } catch (err) {
      if (err instanceof Error && err.message === 'Pro Required') {
        setShowUpgrade(true);
      } else {
        toastError('Failed to join queue');
      }
      setConnecting(false);
    }
  };

  const renderFlames = (rating: number | null | undefined) => {
    if (!rating) return <span className="rate-link">Rate</span>;
    return (
      <span className="flame-row">
        {[1, 2, 3, 4, 5].map(i => (
          <span key={i} className={`flame ${i <= rating ? 'lit' : ''}`}>🔥</span>
        ))}
      </span>
    );
  };

  return (
    <div className="home-tab">
      {/* Welcome */}
      <h1 className="home-greeting">Hey, {profile.display_name} 🔥</h1>
      <p className="home-mood">{getGreetingMessage()}</p>

      {/* Call Button Card */}
      <div className="call-card">
        <div className="call-card-glow" />
        <div className="call-card-inner">
          {/* Status */}
          <div className="live-status-pill">
            <span className={`live-dot ${isLive ? '' : 'offline'}`} />
            <span>{isLive ? 'RageRoom is live' : 'RageRoom is offline'}</span>
          </div>

          {/* Call Button */}
          <div className="dash-call-wrapper">
            {!connecting ? (
              <>
                <div className="dash-ring-1" />
                <div className="dash-ring-2" />
                <div className="dash-ring-3" />
                <div className="dash-call-halo" />
                <button className="dash-call-core" onClick={handleCall} disabled={!isLive}>
                  <svg viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                  </svg>
                </button>
              </>
            ) : (
              <div className="connecting-pill">
                <div className="connecting-spinner" />
                <span>Connecting...</span>
              </div>
            )}
          </div>

          {!connecting && (
            <>
              <h3 className="call-label">TAP TO CALL</h3>
              <p className="call-sublabel">connect with a stranger instantly</p>
            </>
          )}

          {/* Queue Info */}
          <div className="queue-info">
            <div className="queue-stat">
              <span className="queue-num">{queueCount}</span>
              <span className="queue-label">in queue</span>
            </div>
            <div className="queue-divider" />
            <div className="queue-stat">
              <span className="queue-num">~{avgWait}s</span>
              <span className="queue-label">avg wait</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Calls */}
      <div className="recent-section">
        <div className="recent-header">
          <h2>Recent calls</h2>
          <button className="view-all-link" onClick={() => navigate('/dashboard/history')}>View all →</button>
        </div>

        {recentCalls.length === 0 ? (
          <div className="empty-calls-card">
            <div className="empty-icon">📞</div>
            <h3>No calls yet</h3>
            <p>Your call history will appear here after your first roast</p>
            <button className="make-first-link" onClick={handleCall}>Make your first call ↑</button>
          </div>
        ) : (
          <div className="recent-list">
            {recentCalls.map(call => (
              <div key={call.id} className="recent-call-row" onClick={() => navigate('/dashboard/history')}>
                <div className="call-row-left">
                  <span className="stranger-id">{call.stranger_name}</span>
                  <span className="call-date">{call.date_relative}</span>
                </div>
                <div className="call-row-center">
                  <span className="call-dur">⏱ {call.duration_formatted}</span>
                </div>
                <div className="call-row-right">
                  {renderFlames(call.my_rating?.rating)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showUpgrade && <UpgradeModal onClose={() => setShowUpgrade(false)} trigger="generic" />}
    </div>
  );
}
