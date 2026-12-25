import React from 'react';
import { NavLink } from 'react-router-dom';
import BrandLogo from '../../assets/BrandLogo.jsx';

const ROLE_NAV_ITEMS = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/admin/doctors', label: 'Manage Doctors', icon: 'bi-person-badge-fill' },
    { to: '/admin/patients', label: 'Manage Patients', icon: 'bi-people-fill' },
    { to: '/admin/appointments', label: 'Manage Appointments', icon: 'bi-calendar2-check-fill' },
    { to: '/admin/reports', label: 'Reports', icon: 'bi-bar-chart-line-fill' },
    { to: '/admin/settings', label: 'Settings', icon: 'bi-gear-fill' },
  ],
  doctor: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/doctor/appointments', label: 'My Appointments', icon: 'bi-calendar-week-fill' },
    { to: '/doctor/patients', label: 'Patient Details', icon: 'bi-file-medical-fill' },
    { to: '/doctor/consultations', label: 'Consultations', icon: 'bi-clipboard2-pulse-fill' },
    { to: '/doctor/profile', label: 'My Profile', icon: 'bi-person-circle' },
  ],
  patient: [
    { to: '/patient/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/patient/doctors', label: 'Find Doctors', icon: 'bi-search-heart-fill' },
    { to: '/patient/book', label: 'Book Appointment', icon: 'bi-calendar-plus-fill' },
    { to: '/patient/appointments', label: 'My Appointments', icon: 'bi-calendar-check-fill' },
    { to: '/patient/history', label: 'Appointment History', icon: 'bi-clock-history' },
    { to: '/patient/profile', label: 'My Profile', icon: 'bi-person-circle' },
  ],
};

const Sidebar = ({ role, isOpen, onClose, onLogout }) => {
  const navItems = ROLE_NAV_ITEMS[role] || [];

  return (
    <>
      {isOpen && (
        <div
          className="cp-backdrop d-lg-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`cp-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cp-sidebar-brand justify-content-between">
          <BrandLogo dark />
          <button
            type="button"
            className="btn btn-sm text-white-50 d-lg-none p-1"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="cp-sidebar-nav" aria-label="Primary navigation">
          <div className="cp-sidebar-section-label">
            {role ? `${role.toUpperCase()} PORTAL` : 'NAVIGATION'}
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `cp-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="cp-sidebar-footer">
          <button
            type="button"
            className="cp-nav-link text-danger-emphasis"
            onClick={onLogout}
            style={{ color: '#FCA5A5' }}
          >
            <i className="bi bi-box-arrow-left" style={{ color: '#F87171' }} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
