import React from 'react';

const StatCard = ({
  title,
  value,
  subtitle,
  icon = 'bi-activity',
  color = 'primary',
  trend,
}) => {
  const palette = {
    primary: { bg: '#EFF6FF', fg: '#2563EB' },
    teal: { bg: '#CCFBF1', fg: '#0F766E' },
    green: { bg: '#DCFCE7', fg: '#15803D' },
    amber: { bg: '#FEF3C7', fg: '#B45309' },
    red: { bg: '#FEE2E2', fg: '#B91C1C' },
    slate: { bg: '#F1F5F9', fg: '#334155' },
  };
  const theme = palette[color] || palette.primary;

  return (
    <div className="cp-stat-card">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="text-muted fw-semibold mb-1" style={{ fontSize: '0.8rem' }}>
            {title}
          </div>
          <div
            className="fw-bold font-heading tabular-nums"
            style={{ fontSize: '1.75rem', lineHeight: 1.15, color: '#0F172A' }}
          >
            {value}
          </div>
          {subtitle && (
            <div className="text-muted mt-2" style={{ fontSize: '0.78rem' }}>
              {subtitle}
            </div>
          )}
        </div>
        <div
          className="cp-stat-icon"
          style={{ backgroundColor: theme.bg, color: theme.fg }}
        >
          <i className={`bi ${icon}`} />
        </div>
      </div>
      {trend && (
        <div className="mt-3 pt-2 border-top d-flex align-items-center gap-1" style={{ fontSize: '0.76rem' }}>
          <span className="fw-semibold" style={{ color: theme.fg }}>
            {trend}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
