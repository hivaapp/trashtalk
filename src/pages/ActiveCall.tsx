import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import './ActiveCall.css';

export default function ActiveCall() {
  const { addCallRecord, updateCallRating } = useAuth();
  const { profile: user } = useUser();
  const { success } = useToast();
  const navigate = useNavigate();

  const [phase, setPhase] = useState<'queue' | 'found' | 'call' | 'ended'>('queue');
  const [strangerId] = useState(`Stranger #${Math.floor(1000 + Math.random() * 9000)}`);
  const [queueTime, setQueueTime] = useState(0);
  const [callTime, setCallTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const queueRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const callRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const callIdRef = useRef(Date.now().toString());

  // Audio bars animation values
  const [bars, setBars] = useState([12, 24, 16, 8, 20]);
  useEffect(() => {
    if (phase !== 'call') return;
    const interval = setInterval(() => {
      setBars(prev => prev.map(() => 8 + Math.floor(Math.random() * 20)));
    }, 300);
    return () => clearInterval(interval);
  }, [phase]);

  // Queue phase: count up then transition
  useEffect(() => {
    if (phase !== 'queue') return;
    queueRef.current = setInterval(() => setQueueTime(t => t + 1), 1000);
    const match = setTimeout(() => {
      clearInterval(queueRef.current);
      setPhase('found');
    }, 3000 + Math.random() * 3000); // 3-6s
    return () => { clearInterval(queueRef.current); clearTimeout(match); };
  }, [phase]);

  // Found phase: 3s then move to call
  useEffect(() => {
    if (phase !== 'found') return;
    const t = setTimeout(() => setPhase('call'), 3000);
    return () => clearTimeout(t);
  }, [phase]);

  // Call phase: timer
  useEffect(() => {
    if (phase !== 'call') return;
    callRef.current = setInterval(() => setCallTime(t => t + 1), 1000);
    return () => clearInterval(callRef.current);
  }, [phase]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const endCall = useCallback(() => {
    clearInterval(callRef.current);
    setPhase('ended');
    // Save call record
    const now = new Date();
    addCallRecord({
      id: callIdRef.current,
      strangerId,
      date: 'Just now',
      duration: formatTime(callTime),
      durationSeconds: callTime,
      rating: null,
      planUsed: user?.plan || 'free',
      queueWait: `${queueTime} seconds`,
      startTime: new Date(now.getTime() - callTime * 1000).toLocaleTimeString(),
      endTime: now.toLocaleTimeString(),
    });
  }, [callTime, queueTime, strangerId, addCallRecord, user]);

  const handleRate = (rating: number) => {
    setSelectedRating(rating);
    updateCallRating(callIdRef.current, rating);
    success('Rating saved', `${rating}/5 flames 🔥`);
  };

  const goHome = () => navigate('/dashboard');

  // Leave queue
  const leaveQueue = () => {
    clearInterval(queueRef.current);
    navigate('/dashboard');
  };

  const initial = user?.display_name.charAt(0).toUpperCase() || '?';

  return (
    <div className="call-screen">
      {/* ===== QUEUE ===== */}
      {phase === 'queue' && (
        <div className="call-phase queue-phase">
          <div className="queue-pulse-ring" />
          <div className="queue-pulse-ring delay" />
          <div className="queue-icon-wrap">
            <div className="queue-icon">🔍</div>
          </div>
          <h1>Finding someone to roast...</h1>
          <p className="queue-timer">Queue time: {formatTime(queueTime)}</p>
          <div className="queue-funfact-wrap">
            <p className="queue-funfact">💡 Average wait time: ~12 seconds</p>
            <p className="queue-funfact">🔥 {14} people in queue right now</p>
          </div>
          <button className="queue-leave" onClick={leaveQueue}>Leave Queue</button>
        </div>
      )}

      {/* ===== FOUND ===== */}
      {phase === 'found' && (
        <div className="call-phase found-phase">
          <div className="found-avatar-pop">
            <div className="found-avatar">{strangerId.split('#')[1]?.charAt(0) || '?'}</div>
          </div>
          <h1 className="found-title">Match found!</h1>
          <p className="found-sub">{strangerId}</p>
          <div className="found-dots">
            <span className="dot" /><span className="dot" /><span className="dot" />
          </div>
          <p className="found-connecting">Connecting you now...</p>
        </div>
      )}

      {/* ===== ACTIVE CALL ===== */}
      {phase === 'call' && (
        <div className="call-phase active-phase">
          {/* Header */}
          <div className="active-header">
            <div className="live-indicator">
              <span className="live-dot-red" />
              <span>LIVE</span>
            </div>
            <span className="active-timer">{formatTime(callTime)}</span>
            <span className="active-stranger">{strangerId}</span>
          </div>

          {/* Audio Visualization */}
          <div className="audio-vis-section">
            <div className="audio-participant you">
              <div className="audio-avatar you-avatar">{initial}</div>
              <div className="audio-bars-viz">
                {bars.map((h, i) => (
                  <div key={i} className="audio-bar-v you-bar" style={{ height: muted ? 4 : h }} />
                ))}
              </div>
              <span className="audio-name">You {muted && '(muted)'}</span>
            </div>

            <div className="vs-badge">VS</div>

            <div className="audio-participant stranger">
              <div className="audio-avatar stranger-avatar">{strangerId.split('#')[1]?.charAt(0) || '?'}</div>
              <div className="audio-bars-viz">
                {bars.map((h, i) => (
                  <div key={i} className="audio-bar-v stranger-bar" style={{ height: h * 0.8 }} />
                ))}
              </div>
              <span className="audio-name">{strangerId}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="call-controls">
            <button className={`ctrl-btn mute-btn ${muted ? 'active' : ''}`} onClick={() => setMuted(!muted)}>
              {muted ? '🔇' : '🎤'}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>
            <button className="ctrl-btn end-btn" onClick={endCall}>
              📞
              <span>End Call</span>
            </button>
            <button className="ctrl-btn next-btn" onClick={() => { endCall(); }}>
              ⏭
              <span>Next</span>
            </button>
          </div>

          {/* Time warning */}
          {callTime > 240 && user?.plan === 'free' && (
            <div className="time-warning">
              <span>⚠️</span>
              <span>Free plan: {300 - callTime > 0 ? `${formatTime(300 - callTime)} remaining` : "Time's up!"}</span>
            </div>
          )}
        </div>
      )}

      {/* ===== POST-CALL ===== */}
      {phase === 'ended' && (
        <div className="call-phase ended-phase">
          <h1 className="ended-title">Call ended</h1>
          <div className="ended-stats">
            <div className="ended-stat">
              <span className="ended-num">{formatTime(callTime)}</span>
              <span className="ended-label">Duration</span>
            </div>
            <div className="ended-divider" />
            <div className="ended-stat">
              <span className="ended-num">{strangerId}</span>
              <span className="ended-label">Opponent</span>
            </div>
          </div>

          {/* Rate */}
          <div className="rate-section">
            <h2>How was the roast?</h2>
            <p>Rate your experience with {strangerId}</p>
            <div className="rate-flames-big">
              {[1, 2, 3, 4, 5].map(i => (
                <span
                  key={i}
                  className={`rate-flame-big ${i <= (hoverRating || selectedRating) ? 'lit' : ''} ${selectedRating > 0 ? 'rated' : ''}`}
                  onMouseEnter={() => { if (!selectedRating) setHoverRating(i); }}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => handleRate(i)}
                >🔥</span>
              ))}
            </div>
            {selectedRating > 0 && (
              <p className="rate-text">
                {selectedRating === 1 && '"Meh. Like arguing with a ChatGPT bot."'}
                {selectedRating === 2 && '"They tried. Bless their heart."'}
                {selectedRating === 3 && '"Decent sparring partner."'}
                {selectedRating === 4 && '"That one stung. In a good way."'}
                {selectedRating === 5 && '"Absolutely unhinged. I need a rematch."'}
              </p>
            )}
            {!selectedRating && <button className="skip-rating" onClick={goHome}>Skip rating</button>}
          </div>

          {/* Actions */}
          <div className="ended-actions">
            <button className="btn-orange" onClick={() => navigate('/call')} style={{ flex: 1 }}>Find another stranger</button>
            <button className="btn-ghost-full" onClick={goHome} style={{ flex: 1 }}>Back to Dashboard</button>
          </div>
        </div>
      )}
    </div>
  );
}
