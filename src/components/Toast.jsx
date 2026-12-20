import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Toast() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            style={{ display: 'inline-flex' }}
          >
            <X size={14} strokeWidth={2.8} />
          </button>
        </div>
      ))}
    </div>
  );
}
