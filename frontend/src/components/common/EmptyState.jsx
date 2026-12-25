import React from 'react';

const EmptyState = ({
  icon = 'bi-inbox',
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  action,
}) => (
  <div className="text-center py-5 px-3">
    <div
      className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
      style={{
        width: 60,
        height: 60,
        backgroundColor: '#EFF6FF',
        color: '#2563EB',
        fontSize: '1.5rem',
      }}
    >
      <i className={`bi ${icon}`} />
    </div>
    <h6 className="fw-bold mb-1" style={{ color: '#0F172A' }}>
      {title}
    </h6>
    <p className="text-muted mb-3 mx-auto" style={{ maxWidth: 420, fontSize: '0.88rem' }}>
      {description}
    </p>
    {action && <div>{action}</div>}
  </div>
);

export default EmptyState;
