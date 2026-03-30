import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCallHistory } from '../hooks/useCallHistory';
import { useToast } from '../context/ToastContext';
import { RATING_MESSAGES, REPORT_REASONS } from '../config/constants';
import './HistoryTab.css';

const FILTER_MAP = {
  'All': 'all' as const,
  'This Week': 'this_week' as const,
  'This Month': 'this_month' as const,
  'Rated 🔥🔥🔥🔥🔥': 'top_rated' as const,
};

const SORT_MAP = {
  'Newest first': 'newest' as const,
  'Oldest first': 'oldest' as const,
  'Longest duration': 'longest' as const,
  'Highest rated': 'highest_rated' as const,
};

const FILTERS = Object.keys(FILTER_MAP);
const SORTS = Object.keys(SORT_MAP);

export default function HistoryTab() {
  const {
    calls, isLoading, isLoadingMore,
    setFilter, setSort, loadMore, pagination,
  } = useCallHistory();
  const { success, error: toastError, info } = useToast();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Newest first');
  const [showSort, setShowSort] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [ratingCallId, setRatingCallId] = useState<string | null>(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [reportCallId, setReportCallId] = useState<string | null>(null);
  const [reportStep, setReportStep] = useState<'form' | 'done'>('form');
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');

  const handleFilterChange = (label: string) => {
    setActiveFilter(label);
    setFilter(FILTER_MAP[label as keyof typeof FILTER_MAP]);
  };

  const handleSortChange = (label: string) => {
    setSortBy(label);
    setSort(SORT_MAP[label as keyof typeof SORT_MAP]);
    setShowSort(false);
  };

  const handleRate = async (rating: number) => {
    try {
      success('Rating saved', RATING_MESSAGES[rating]);
      setRatingCallId(null);
    } catch {
      toastError('Failed to save rating');
    }
  };

  const handleReport = async () => {
    if (!reportCallId || !reportReason) return;
    try {
      setReportStep('done');
    } catch {
      toastError('Failed to submit report');
    }
  };

  const handleRematch = async () => {
    try {
      info('Rematch requested');
    } catch (err: any) {
      toastError(err?.message || 'Rematch not available');
    }
  };

  if (isLoading) {
    return (
      <div className="history-tab">
        <h1 className="dash-page-title">Call History</h1>
        <p className="dash-page-subtitle">Loading your call history...</p>
        <div className="history-loading">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-row" style={{ height: 56, borderRadius: 8, marginBottom: 8, background: 'var(--bg-secondary, #1a1919)' }} />
          ))}
        </div>
      </div>
    );
  }

  if (calls.length === 0 && activeFilter === 'All') {
    return (
      <div className="history-tab">
        <h1 className="dash-page-title">Call History</h1>
        <p className="dash-page-subtitle">Every stranger you've ever yelled at. For the memories.</p>
        <div className="history-empty">
          <div className="history-empty-icon">💬</div>
          <h2>No history yet</h2>
          <p>Once you start roasting, every call will be logged here. Complete with duration, ratings, and bragging rights.</p>
          <button className="btn-orange" onClick={() => navigate('/dashboard')}>Make your first call</button>
        </div>
      </div>
    );
  }

  return (
    <div className="history-tab">
      <h1 className="dash-page-title">Call History</h1>
      <p className="dash-page-subtitle">Every stranger you've ever yelled at. For the memories.</p>

      {/* Filters & Sort */}
      <div className="history-bar">
        <div className="filter-chips">
          {FILTERS.map(f => (
            <button key={f} className={`chip ${activeFilter === f ? 'active' : ''}`} onClick={() => handleFilterChange(f)}>{f}</button>
          ))}
        </div>
        <div className="sort-wrap">
          <button className="sort-btn" onClick={() => setShowSort(!showSort)}>
            Sort by: {sortBy} <span className="sort-chevron">▼</span>
          </button>
          {showSort && (
            <div className="sort-dropdown" onMouseLeave={() => setShowSort(false)}>
              {SORTS.map(s => (
                <button key={s} className={`sort-option ${sortBy === s ? 'active' : ''}`} onClick={() => handleSortChange(s)}>
                  {s} {sortBy === s && '✓'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Call List */}
      <div className="history-list">
        {calls.map(call => (
          <div key={call.id} className={`history-card ${expandedId === call.id ? 'expanded' : ''}`}>
            <div className="history-row" onClick={() => setExpandedId(expandedId === call.id ? null : call.id)}>
              <div className="h-left">
                <span className="h-stranger">{call.stranger_name}</span>
                <span className="h-date">{call.date_relative}</span>
              </div>
              <span className="h-duration">⏱ {call.duration_formatted}</span>
              <span className="h-flames">
                {call.my_rating ? [1,2,3,4,5].map(i => <span key={i} className={`flame ${i <= call.my_rating!.rating ? 'lit' : ''}`}>🔥</span>) : <span className="h-unrated">Unrated</span>}
              </span>
              <span className={`h-plan-badge ${call.plan_used}`}>{call.plan_used === 'pro' ? 'PRO' : 'FREE'}</span>
              <span className={`h-chevron ${expandedId === call.id ? 'open' : ''}`}>▼</span>
            </div>

            {/* Expanded */}
            {expandedId === call.id && (
              <div className="h-expanded">
                <div className="h-divider" />
                <div className="h-details-grid">
                  <div className="h-details-left">
                    <div className="h-detail"><span className="h-label">STARTED</span><span className="h-value">{call.date_formatted}</span></div>
                    <div className="h-detail"><span className="h-label">DURATION</span><span className="h-value">{call.duration_formatted}</span></div>
                    <div className="h-detail"><span className="h-label">PLAN USED</span><span className="h-value">{call.plan_used === 'free' ? 'Free (5 min limit)' : 'Pro (30 min limit)'}</span></div>
                    <div className="h-detail"><span className="h-label">QUEUE WAIT</span><span className="h-value">{call.queue_wait_seconds}s</span></div>
                    <div className="h-detail"><span className="h-label">ENDED BY</span><span className="h-value">{call.ended_by_me ? 'You' : 'Stranger'}</span></div>
                  </div>
                  <div className="h-details-right">
                    {!call.is_rated && ratingCallId !== call.id ? (
                      <button className="btn-orange-sm" onClick={() => setRatingCallId(call.id)}>Rate this call</button>
                    ) : call.is_rated && ratingCallId !== call.id ? (
                      <button className="btn-ghost-sm" onClick={() => setRatingCallId(call.id)}>Update rating</button>
                    ) : null}

                    {ratingCallId === call.id && (
                      <div className="inline-rating">
                        <div className="rating-flames">
                          {[1,2,3,4,5].map(i => (
                            <span
                              key={i}
                              className={`rate-flame ${i <= hoverRating ? 'hover' : ''}`}
                              onMouseEnter={() => setHoverRating(i)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => handleRate(i)}
                            >🔥</span>
                          ))}
                        </div>
                        {hoverRating > 0 && <p className="rating-text">{RATING_MESSAGES[hoverRating]}</p>}
                      </div>
                    )}

                    {call.can_rematch ? (
                      <button className="btn-ghost-sm" onClick={() => handleRematch()}>🔁 Request rematch</button>
                    ) : (
                      <button className="btn-ghost-sm lock">🔒 Request rematch</button>
                    )}
                    <button className="report-link" onClick={() => { setShowReport(true); setReportCallId(call.id); setReportStep('form'); setReportReason(''); setReportDetails(''); }}>Report issue</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Load More */}
      {pagination.has_more && (
        <button className="btn-ghost-sm" style={{ width: '100%', marginTop: 16 }} onClick={loadMore} disabled={isLoadingMore}>
          {isLoadingMore ? 'Loading...' : 'Load more calls'}
        </button>
      )}

      {/* Report Modal */}
      {showReport && (
        <>
          <div className="report-backdrop" onClick={() => setShowReport(false)} />
          <div className="report-modal">
            <button className="upgrade-close" onClick={() => setShowReport(false)}>×</button>
            {reportStep === 'form' ? (
              <>
                <h2 className="report-title">Report an issue</h2>
                <p className="report-subtitle">We take safety seriously. Let us know what happened.</p>
                <div className="report-options">
                  {REPORT_REASONS.map(opt => (
                    <label key={opt.value} className="report-option">
                      <div className={`radio-circle ${reportReason === opt.label ? 'selected' : ''}`}><div className="radio-dot" /></div>
                      <span>{opt.label}</span>
                      <input type="radio" name="reason" value={opt.label} checked={reportReason === opt.label} onChange={() => setReportReason(opt.label)} style={{ display: 'none' }} />
                    </label>
                  ))}
                </div>
                <textarea className="report-textarea" placeholder="Tell us more..." maxLength={500} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} />
                <button className="btn-orange-full" onClick={handleReport}>Submit Report</button>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                <h2 className="report-title">Report submitted</h2>
                <p className="report-subtitle">We'll review this within 24 hours.</p>
                <button className="btn-ghost-full" onClick={() => setShowReport(false)}>Close</button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
