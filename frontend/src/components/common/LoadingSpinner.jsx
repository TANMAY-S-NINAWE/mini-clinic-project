import React from 'react';

const LoadingSpinner = ({ label = 'Loading data...', fullPage = false }) => {
  const inner = (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
      <div
        className="spinner-border text-primary mb-3"
        role="status"
        style={{ width: '2.25rem', height: '2.25rem' }}
      >
        <span className="visually-hidden">{label}</span>
      </div>
      <div className="text-muted fw-medium" style={{ fontSize: '0.9rem' }}>
        {label}
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        {inner}
      </div>
    );
  }

  return inner;
};

export default LoadingSpinner;
