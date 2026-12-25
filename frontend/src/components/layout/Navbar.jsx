import React from 'react';
import { Link } from 'react-router-dom';
import { getInitials } from '../../utils/formatters.js';

const Navbar = ({ user, pageTitle, onToggleSidebar, onLogout }) => {
  const roleBadgeMap = {
    admin: { label: 'Administrator', bg: '#EFF6FF', color: '#2563EB' },
    doctor: { label: 'Physician', bg: '#CCFBF1', color: '#0F766E' },
    patient: { label: 'Patient', bg: '#F1F5F9', color: '#334155' },
  };
  const roleMeta = roleBadgeMap[user?.role] || roleBadgeMap.patient;

  const profilePath =
    user?.role === 'doctor'
      ? '/doctor/profile'
      : user?.role === 'patient'
      ? '/patient/profile'
      : '/admin/settings';

  return (
    <header className="cp-topbar">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn btn-cp-outline btn-sm d-lg-none px-2 py-1"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>
        <div>
          <h5 className="mb-0 fw-bold font-heading" style={{ color: '#0F172A' }}>
            {pageTitle}
          </h5>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <span
          className="d-none d-sm-inline-flex align-items-center gap-1 px-2.5 py-1 rounded-pill fw-semibold"
          style={{
            backgroundColor: roleMeta.bg,
            color: roleMeta.color,
            fontSize: '0.75rem',
            padding: '5px 12px',
          }}
        >
          <i className="bi bi-shield-check" />
          {roleMeta.label}
        </span>

        <div className="dropdown">
          <button
            className="btn d-flex align-items-center gap-2 border-0 p-1 rounded-pill"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <div
              className="cp-avatar text-white"
              style={{
                width: 36,
                height: 36,
                backgroundColor: user?.avatarColor || '#2563EB',
                fontSize: '0.82rem',
              }}
            >
              {getInitials(user?.fullName)}
            </div>
            <div className="text-start d-none d-md-block me-1">
              <div className="fw-semibold lh-1" style={{ fontSize: '0.86rem', color: '#0F172A' }}>
                {user?.fullName}
              </div>
              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                {user?.email}
              </div>
            </div>
            <i className="bi bi-chevron-down text-muted small d-none d-md-inline" />
          </button>

          <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2 p-2">
            <li className="px-3 py-2 border-bottom mb-1 d-md-none">
              <div className="fw-bold small">{user?.fullName}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{user?.email}</div>
            </li>
            <li>
              <Link className="dropdown-item rounded-2 py-2 small" to={profilePath}>
                <i className="bi bi-person-gear me-2 text-primary" />
                {user?.role === 'admin' ? 'Clinic Settings' : 'My Profile'}
              </Link>
            </li>
            <li>
              <hr className="dropdown-divider my-1" />
            </li>
            <li>
              <button
                type="button"
                className="dropdown-item rounded-2 py-2 small text-danger"
                onClick={onLogout}
              >
                <i className="bi bi-box-arrow-right me-2" />
                Sign Out
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
