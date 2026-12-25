import React from 'react';

const BrandLogo = ({ dark = false, compact = false }) => (
  <div className="d-flex align-items-center gap-2 text-decoration-none">
    <span
      className="d-inline-flex align-items-center justify-content-center rounded-3 shadow-sm"
      style={{
        width: 38,
        height: 38,
        background: 'linear-gradient(135deg, #2563EB 0%, #0F766E 100%)',
        flexShrink: 0,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M10 3H14V10H21V14H14V21H10V14H3V10H10V3Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
    {!compact && (
      <div className="lh-sm">
        <div
          className="fw-bold font-heading"
          style={{ fontSize: '1.05rem', color: dark ? '#FFFFFF' : '#0F172A' }}
        >
          CarePulse
        </div>
        <div
          style={{
            fontSize: '0.7rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: dark ? '#94A3B8' : '#64748B',
            fontWeight: 600,
          }}
        >
          Clinic Portal
        </div>
      </div>
    )}
  </div>
);

export default BrandLogo;
