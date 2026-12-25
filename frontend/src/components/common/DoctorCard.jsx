import React from 'react';
import { formatCurrency, getInitials } from '../../utils/formatters.js';
import StatusBadge from './StatusBadge.jsx';

const DoctorCard = ({ doctor, onBook, onViewProfile }) => (
  <div className="cp-card cp-card-hover p-4 h-100 d-flex flex-column">
    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
      <div className="d-flex align-items-center gap-3">
        <div
          className="cp-avatar text-white shadow-sm"
          style={{
            width: 54,
            height: 54,
            backgroundColor: doctor.avatarColor || '#2563EB',
            fontSize: '1.05rem',
          }}
        >
          {getInitials(doctor.fullName)}
        </div>
        <div>
          <h6 className="fw-bold mb-1" style={{ color: '#0F172A' }}>
            {doctor.fullName}
          </h6>
          <div className="text-primary fw-semibold" style={{ fontSize: '0.82rem' }}>
            {doctor.specialization}
          </div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            {doctor.department} • {doctor.qualification}
          </div>
        </div>
      </div>
      <StatusBadge status={doctor.status} />
    </div>

    {doctor.bio && (
      <p className="text-muted mb-3" style={{ fontSize: '0.84rem', lineHeight: 1.5 }}>
        {doctor.bio}
      </p>
    )}

    <div className="row g-2 mb-3 mt-auto">
      <div className="col-6">
        <div className="p-2 rounded-3 bg-light">
          <div className="text-muted" style={{ fontSize: '0.72rem' }}>Experience</div>
          <div className="fw-bold tabular-nums" style={{ fontSize: '0.88rem' }}>
            {doctor.experience} Years
          </div>
        </div>
      </div>
      <div className="col-6">
        <div className="p-2 rounded-3 bg-light">
          <div className="text-muted" style={{ fontSize: '0.72rem' }}>Consultation Fee</div>
          <div className="fw-bold tabular-nums text-success" style={{ fontSize: '0.88rem' }}>
            {formatCurrency(doctor.consultationFee)}
          </div>
        </div>
      </div>
    </div>

    <div className="mb-3">
      <div className="text-muted fw-semibold mb-1" style={{ fontSize: '0.74rem' }}>
        Available Days
      </div>
      <div className="d-flex flex-wrap gap-1">
        {(doctor.availableDays || []).map((day) => (
          <span
            key={day}
            className="badge rounded-pill text-bg-light border fw-medium"
            style={{ fontSize: '0.72rem', color: '#334155' }}
          >
            {day}
          </span>
        ))}
      </div>
    </div>

    <div className="d-flex gap-2 pt-2 border-top">
      {onViewProfile && (
        <button
          type="button"
          className="btn btn-cp-outline btn-sm flex-fill"
          onClick={() => onViewProfile(doctor)}
        >
          <i className="bi bi-person-vcard me-1" />
          Profile
        </button>
      )}
      {onBook && (
        <button
          type="button"
          className="btn btn-cp-primary btn-sm flex-fill"
          disabled={doctor.status !== 'Active'}
          onClick={() => onBook(doctor)}
        >
          <i className="bi bi-calendar-plus me-1" />
          {doctor.status === 'Active' ? 'Book Appointment' : 'Unavailable'}
        </button>
      )}
    </div>
  </div>
);

export default DoctorCard;
