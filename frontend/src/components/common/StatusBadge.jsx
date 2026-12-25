import React from 'react';
import { getStatusMeta } from '../../utils/formatters.js';

const StatusBadge = ({ status }) => {
  const meta = getStatusMeta(status);
  return (
    <span className={`cp-badge ${meta.className}`}>
      <span className="cp-badge-dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
};

export default StatusBadge;
