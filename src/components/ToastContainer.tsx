import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';
import './ToastContainer.css';

const ICONS: Record<string, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }: { toast: { id: string; type: string; title: string; description?: string; duration?: number }; onRemove: () => void }) {
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(100);
  const duration = toast.duration || 4000;
  const mountTime = useState(() => Date.now())[0];

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - mountTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        setExiting(true);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [mountTime, duration]);

  useEffect(() => {
    if (exiting) {
      const t = setTimeout(onRemove, 300);
      return () => clearTimeout(t);
    }
  }, [exiting, onRemove]);

  return (
    <div className={`toast-item toast-${toast.type} ${exiting ? 'toast-exit' : ''}`}>
      <div className={`toast-icon toast-icon-${toast.type}`}>
        {ICONS[toast.type] || 'ℹ'}
      </div>
      <div className="toast-content">
        <div className="toast-title">{toast.title}</div>
        {toast.description && <div className="toast-desc">{toast.description}</div>}
      </div>
      <button className="toast-close" onClick={() => { setExiting(true); }}>×</button>
      <div className="toast-progress">
        <div className={`toast-progress-bar toast-progress-${toast.type}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
