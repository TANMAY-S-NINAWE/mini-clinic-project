import React from 'react';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import StatusBadge from './StatusBadge.jsx';

const AppointmentCard = ({
  appointment,
  onViewDetails,
  onCancel,
  showPatient = false,
  extraActions,
}) => {
  const canCancel = ['Pending', 'Approved'].includes(appointment.status);

  return (
    <div className="cp-card cp-card-hover p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div>
          <span
            className="badge rounded-pill mb-2 tabular-nums"
            style={{ backgroundColor: '#EFF6FF', color: '#2563EB', fontWeight: 700 }}
          >
            {appointment.code}
          </span>
          <h6 className="fw-bold mb-1" style={{ color: '#0F172A' }}>
            {showPatient ? appointment.patientName : appointment.doctorName}
          </h6>
          <div className="text-muted" style={{ fontSize: '0.82rem' }}>
            {appointment.department}
            {showPatient && ` • ${appointment.doctorName}`}
          </div>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="d-flex flex-wrap gap-3 text-secondary mb-3" style={{ fontSize: '0.84rem' }}>
        <span className="d-inline-flex align-items-center gap-1">
          <i className="bi bi-calendar3 text-primary" />
          <span className="tabular-nums">{formatDate(appointment.date)}</span>
        </span>
        <span className="d-inline-flex align-items-center gap-1">
          <i className="bi bi-clock text-primary" />
          <span className="tabular-nums">{appointment.time}</span>
        </span>
        {appointment.fee && (
          <span className="d-inline-flex align-items-center gap-1">
            <i className="bi bi-cash-coin text-success" />
            <span className="tabular-nums">{formatCurrency(appointment.fee)}</span>
          </span>
        )}
      </div>

      <p
        className="text-muted mb-3 flex-grow-1"
        style={{ fontSize: '0.84rem', lineHeight: 1.5 }}
      >
        <strong className="text-dark">Reason:</strong> {appointment.reason}
      </p>

      <div className="d-flex flex-wrap gap-2 pt-2 border-top">
        {onViewDetails && (
          <button
            type="button"
            className="btn btn-cp-outline btn-sm"
            onClick={() => onViewDetails(appointment)}
          >
            <i className="bi bi-eye me-1" />
            Details
          </button>
        )}
        {onCancel && canCancel && (
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => onCancel(appointment)}
          >
            <i className="bi bi-x-circle me-1" />
            Cancel
          </button>
        )}
        {extraActions}
      </div>
    </div>
  );
};

export default AppointmentCard;
