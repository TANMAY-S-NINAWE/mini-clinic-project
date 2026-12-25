import React from 'react';
import useToast from '../../hooks/useToast.js';

const ToastContainer = () => {
  const { toasts, dismissToast } = useToast();

  if (!toasts || toasts.length === 0) return null;

  const iconMap = {
    success: { icon: 'bi-check-circle-fill', color: '#15803D' },
    danger: { icon: 'bi-x-octagon-fill', color: '#DC2626' },
    warning: { icon: 'bi-exclamation-triangle-fill', color: '#D97706' },
    info: { icon: 'bi-info-circle-fill', color: '#2563EB' },
  };

  return (
    <div className="cp-toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const cfg = iconMap[toast.type] || iconMap.info;
        return (
          <div key={toast.id} className="cp-toast">
            <i
              className={`bi ${cfg.icon} mt-1`}
              style={{ color: cfg.color, fontSize: '1.1rem', flexShrink: 0 }}
            />
            <div className="flex-grow-1">
              {toast.title && (
                <div className="fw-bold" style={{ fontSize: '0.88rem', color: '#0F172A' }}>
                  {toast.title}
                </div>
              )}
              {toast.message && (
                <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                  {toast.message}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn-close btn-sm"
              style={{ fontSize: '0.7rem' }}
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
            />
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
