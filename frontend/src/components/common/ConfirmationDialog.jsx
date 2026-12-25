import React from 'react';
import Modal from './Modal.jsx';

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  const iconMap = {
    danger: { icon: 'bi-exclamation-triangle-fill', bg: '#FEE2E2', fg: '#DC2626', btn: 'btn-danger' },
    warning: { icon: 'bi-exclamation-circle-fill', bg: '#FEF3C7', fg: '#D97706', btn: 'btn-warning text-dark fw-semibold' },
    primary: { icon: 'bi-check-circle-fill', bg: '#DBEAFE', fg: '#2563EB', btn: 'btn-cp-primary' },
  };
  const cfg = iconMap[variant] || iconMap.danger;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="d-flex align-items-start gap-3">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 44, height: 44, backgroundColor: cfg.bg, color: cfg.fg, fontSize: '1.2rem' }}
        >
          <i className={`bi ${cfg.icon}`} />
        </div>
        <p className="mb-0 text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.55 }}>
          {message}
        </p>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4">
        <button
          type="button"
          className="btn btn-cp-outline px-3"
          onClick={onClose}
          disabled={loading}
        >
          {cancelText}
        </button>
        <button
          type="button"
          className={`btn ${cfg.btn} px-3`}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" />
              Processing...
            </>
          ) : (
            confirmText
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
