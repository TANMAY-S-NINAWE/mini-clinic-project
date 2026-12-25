import React, { useEffect } from 'react';

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthMap = {
    sm: 440,
    md: 600,
    lg: 800,
    xl: 960,
  };

  return (
    <div
      className="cp-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="cp-modal-dialog"
        style={{ maxWidth: maxWidthMap[size] || 600 }}
      >
        <div className="d-flex align-items-start justify-content-between px-4 py-3 border-bottom bg-white">
          <div>
            <h5 className="mb-0 fw-bold font-heading" style={{ color: '#0F172A' }}>
              {title}
            </h5>
            {subtitle && (
              <div className="text-muted mt-1" style={{ fontSize: '0.82rem' }}>
                {subtitle}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn-close ms-3 mt-1"
            onClick={onClose}
            aria-label="Close modal"
          />
        </div>
        <div className="p-4 overflow-auto" style={{ flex: 1 }}>
          {children}
        </div>
        {footer && (
          <div className="px-4 py-3 border-top bg-light d-flex justify-content-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
