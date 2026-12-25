import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../../components/common/AppointmentCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { formatDate } from '../../utils/formatters.js';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { appointments } = useClinic();

  const myAppointments = useMemo(() => {
    const pid = user?.patientId || user?.id;
    return appointments.filter(
      (a) => a.patientId === pid || a.patientName === user?.fullName
    );
  }, [appointments, user]);

  const stats = useMemo(() => {
    const upcoming = myAppointments.filter((a) => ['Pending', 'Approved'].includes(a.status));
    const completed = myAppointments.filter((a) => a.status === 'Completed');
    const cancelled = myAppointments.filter((a) =>
      ['Cancelled', 'Rejected'].includes(a.status)
    );
    return {
      total: myAppointments.length,
      upcomingCount: upcoming.length,
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      nextVisit: upcoming[0] || null,
      recent: myAppointments.slice(0, 3),
    };
  }, [myAppointments]);

  return (
    <DashboardLayout pageTitle="Patient Dashboard">
      <div className="cp-card p-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h5 className="fw-bold font-heading mb-1">Hello, {user?.fullName}</h5>
          <p className="text-muted small mb-0">
            Manage your clinic visits, consult specialists, and track prescriptions in one place.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/patient/doctors" className="btn btn-cp-outline btn-sm">
            <i className="bi bi-search-heart me-1" />
            Find Doctors
          </Link>
          <Link to="/patient/book" className="btn btn-cp-primary btn-sm">
            <i className="bi bi-calendar-plus me-1" />
            Book Appointment
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Appointments"
            value={stats.total}
            subtitle="All clinic bookings"
            icon="bi-calendar2-check"
            color="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Upcoming Visits"
            value={stats.upcomingCount}
            subtitle="Pending or approved"
            icon="bi-calendar-event"
            color="amber"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Completed Visits"
            value={stats.completedCount}
            subtitle="Consultation summaries ready"
            icon="bi-check-circle"
            color="green"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Cancelled / Rejected"
            value={stats.cancelledCount}
            subtitle="Inactive bookings"
            icon="bi-x-circle"
            color="red"
          />
        </div>
      </div>

      {stats.nextVisit && (
        <div
          className="p-4 rounded-4 text-white mb-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ background: 'linear-gradient(135deg, #2563EB 0%, #0F766E 100%)' }}
        >
          <div>
            <span className="badge bg-white text-primary fw-bold mb-2">NEXT UPCOMING VISIT</span>
            <h5 className="fw-bold font-heading mb-1">
              {stats.nextVisit.doctorName} — {stats.nextVisit.department}
            </h5>
            <div className="text-white-50 small">
              {formatDate(stats.nextVisit.date)} at {stats.nextVisit.time} • {stats.nextVisit.reason}
            </div>
          </div>
          <Link to="/patient/appointments" className="btn btn-light fw-semibold">
            Manage Visit
          </Link>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="fw-bold font-heading mb-0">Recent Appointments</h6>
        <Link to="/patient/appointments" className="small fw-semibold text-decoration-none">
          View All <i className="bi bi-arrow-right ms-1" />
        </Link>
      </div>

      {stats.recent.length === 0 ? (
        <div className="cp-card">
          <EmptyState
            icon="bi-calendar-plus"
            title="No appointments yet"
            description="Browse our medical specialists and schedule your first clinic consultation."
            action={
              <Link to="/patient/book" className="btn btn-cp-primary btn-sm">
                Book Your First Appointment
              </Link>
            }
          />
        </div>
      ) : (
        <div className="row g-3">
          {stats.recent.map((apt) => (
            <div key={apt.id} className="col-md-6 col-xl-4">
              <AppointmentCard appointment={apt} />
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientDashboard;
