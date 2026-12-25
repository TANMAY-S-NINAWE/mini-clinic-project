import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { formatDate, getTodayISO } from '../../utils/formatters.js';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { appointments, updateAppointmentStatus } = useClinic();
  const navigate = useNavigate();
  const today = getTodayISO();

  const myAppointments = useMemo(() => {
    const docId = user?.doctorId || user?.id;
    return appointments.filter(
      (a) => a.doctorId === docId || a.doctorName === user?.fullName
    );
  }, [appointments, user]);

  const stats = useMemo(() => {
    const todays = myAppointments.filter((a) => a.date === today);
    const pending = myAppointments.filter((a) => a.status === 'Pending');
    const completed = myAppointments.filter((a) => a.status === 'Completed');
    return {
      total: myAppointments.length,
      todaysCount: todays.length,
      pendingCount: pending.length,
      completedCount: completed.length,
      todaysList: todays,
      pendingList: pending,
    };
  }, [myAppointments, today]);

  return (
    <DashboardLayout pageTitle="Doctor Dashboard">
      <div className="cp-card p-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h5 className="fw-bold font-heading mb-1">Welcome, {user?.fullName}</h5>
          <p className="text-muted small mb-0">
            {user?.department || 'Clinical'} Department • {stats.todaysCount} appointment(s) scheduled for today
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/doctor/appointments" className="btn btn-cp-outline btn-sm">
            <i className="bi bi-calendar-week me-1" />
            View Schedule
          </Link>
          <Link to="/doctor/consultations" className="btn btn-cp-primary btn-sm">
            <i className="bi bi-clipboard2-pulse me-1" />
            Open Consultation
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Appointments"
            value={stats.total}
            subtitle="All assigned patient visits"
            icon="bi-calendar2-check"
            color="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Today's Schedule"
            value={stats.todaysCount}
            subtitle={formatDate(today)}
            icon="bi-calendar-event"
            color="teal"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Pending Approval"
            value={stats.pendingCount}
            subtitle="Awaiting your confirmation"
            icon="bi-hourglass-split"
            color="amber"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Completed Visits"
            value={stats.completedCount}
            subtitle="Consultation notes saved"
            icon="bi-check-circle"
            color="green"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="cp-card h-100">
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <div>
                <h6 className="fw-bold mb-0 font-heading">Today's Queue</h6>
                <small className="text-muted">Patients scheduled for {formatDate(today)}</small>
              </div>
              <Link to="/doctor/appointments" className="btn btn-cp-outline btn-sm">
                Full Schedule
              </Link>
            </div>
            <div className="p-3">
              {stats.todaysList.length === 0 ? (
                <div className="text-center text-muted py-4 small">
                  No visits scheduled for today.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {stats.todaysList.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-3 rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2"
                    >
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="fw-bold small text-primary tabular-nums">{apt.time}</span>
                          <span className="fw-semibold">{apt.patientName}</span>
                          <StatusBadge status={apt.status} />
                        </div>
                        <div className="text-muted small">{apt.reason}</div>
                      </div>
                      {['Approved', 'Pending'].includes(apt.status) && (
                        <button
                          type="button"
                          className="btn btn-cp-secondary btn-sm"
                          onClick={() => navigate(`/doctor/consultations?appointmentId=${apt.id}`)}
                        >
                          <i className="bi bi-clipboard2-plus me-1" />
                          Consult
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="cp-card h-100">
            <div className="p-4 border-bottom">
              <h6 className="fw-bold mb-0 font-heading">Pending Requests</h6>
              <small className="text-muted">Approve or decline new patient bookings</small>
            </div>
            <div className="p-3">
              {stats.pendingList.length === 0 ? (
                <div className="text-center text-muted py-4 small">
                  All appointment requests are reviewed.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {stats.pendingList.map((apt) => (
                    <div key={apt.id} className="p-3 rounded-3 bg-light border">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <div className="fw-semibold">{apt.patientName}</div>
                        <span className="badge text-bg-light border tabular-nums">{apt.code}</span>
                      </div>
                      <div className="text-muted small mb-2">
                        {formatDate(apt.date)} • {apt.time}
                      </div>
                      <div className="small mb-3">{apt.reason}</div>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-success btn-sm flex-fill"
                          onClick={() => updateAppointmentStatus(apt.id, 'Approved')}
                        >
                          <i className="bi bi-check2 me-1" />
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm flex-fill"
                          onClick={() => updateAppointmentStatus(apt.id, 'Rejected')}
                        >
                          <i className="bi bi-x-lg me-1" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
