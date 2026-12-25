import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../../components/common/DataTable.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { calculateAge, formatDate, getInitials } from '../../utils/formatters.js';

const AdminDashboard = () => {
  const { doctors, patients, appointments } = useClinic();

  const stats = useMemo(() => {
    const pending = appointments.filter((a) => a.status === 'Pending').length;
    const approved = appointments.filter((a) => a.status === 'Approved').length;
    const completed = appointments.filter((a) => a.status === 'Completed').length;
    const cancelledOrRejected = appointments.filter((a) =>
      ['Cancelled', 'Rejected'].includes(a.status)
    ).length;
    const activeDoctors = doctors.filter((d) => d.status === 'Active').length;
    return {
      totalDoctors: doctors.length,
      activeDoctors,
      totalPatients: patients.length,
      totalAppointments: appointments.length,
      pending,
      approved,
      completed,
      cancelledOrRejected,
    };
  }, [appointments, doctors, patients]);

  const recentAppointments = useMemo(() => appointments.slice(0, 6), [appointments]);
  const recentPatients = useMemo(() => patients.slice(0, 5), [patients]);

  const statusBars = [
    { label: 'Completed', count: stats.completed, color: '#15803D', bg: '#DCFCE7' },
    { label: 'Approved', count: stats.approved, color: '#2563EB', bg: '#DBEAFE' },
    { label: 'Pending', count: stats.pending, color: '#D97706', bg: '#FEF3C7' },
    { label: 'Cancelled / Rejected', count: stats.cancelledOrRejected, color: '#DC2626', bg: '#FEE2E2' },
  ];

  const appointmentColumns = [
    {
      key: 'code',
      label: 'ID',
      render: (row) => <span className="fw-bold tabular-nums text-primary">{row.code}</span>,
    },
    {
      key: 'patientName',
      label: 'Patient',
      render: (row) => <span className="fw-semibold">{row.patientName}</span>,
    },
    {
      key: 'doctorName',
      label: 'Doctor',
      render: (row) => (
        <div>
          <div className="fw-medium">{row.doctorName}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{row.department}</div>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Schedule',
      render: (row) => (
        <div className="tabular-nums">
          <div>{formatDate(row.date)}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{row.time}</div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <DashboardLayout pageTitle="Admin Dashboard">
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl">
          <StatCard
            title="Total Doctors"
            value={stats.totalDoctors}
            subtitle={`${stats.activeDoctors} active specialists`}
            icon="bi-person-badge-fill"
            color="primary"
          />
        </div>
        <div className="col-sm-6 col-xl">
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            subtitle="Registered outpatient records"
            icon="bi-people-fill"
            color="teal"
          />
        </div>
        <div className="col-sm-6 col-xl">
          <StatCard
            title="Appointments"
            value={stats.totalAppointments}
            subtitle={`${stats.approved} approved upcoming`}
            icon="bi-calendar2-week-fill"
            color="slate"
          />
        </div>
        <div className="col-sm-6 col-xl">
          <StatCard
            title="Pending Review"
            value={stats.pending}
            subtitle="Awaiting triage approval"
            icon="bi-hourglass-split"
            color="amber"
          />
        </div>
        <div className="col-sm-12 col-xl">
          <StatCard
            title="Completed Visits"
            value={stats.completed}
            subtitle="Consultations finalized"
            icon="bi-check2-circle"
            color="green"
          />
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="cp-card h-100">
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <div>
                <h6 className="fw-bold mb-0 font-heading">Recent Appointments</h6>
                <small className="text-muted">Latest scheduled and triage visits</small>
              </div>
              <Link to="/admin/appointments" className="btn btn-cp-outline btn-sm">
                View All
              </Link>
            </div>
            <DataTable columns={appointmentColumns} data={recentAppointments} />
          </div>
        </div>

        <div className="col-lg-4">
          <div className="cp-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h6 className="fw-bold mb-1 font-heading">Appointment Status Overview</h6>
              <p className="text-muted small mb-4">
                Distribution across {stats.totalAppointments} total appointments
              </p>

              <div className="d-flex flex-column gap-3">
                {statusBars.map((item) => {
                  const pct = stats.totalAppointments
                    ? Math.round((item.count / stats.totalAppointments) * 100)
                    : 0;
                  return (
                    <div key={item.label}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold">{item.label}</span>
                        <span className="tabular-nums text-muted">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: 9, backgroundColor: '#F1F5F9', borderRadius: 999 }}>
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: item.color,
                            borderRadius: 999,
                          }}
                          aria-valuenow={pct}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
              <span className="small text-muted">Need detailed analytics?</span>
              <Link to="/admin/reports" className="small fw-semibold text-decoration-none">
                Open Reports <i className="bi bi-arrow-right ms-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="cp-card h-100">
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <div>
                <h6 className="fw-bold mb-0 font-heading">Recent Patient Registrations</h6>
                <small className="text-muted">Newly onboarded outpatient profiles</small>
              </div>
              <Link to="/admin/patients" className="btn btn-cp-outline btn-sm">
                Manage Patients
              </Link>
            </div>
            <div className="p-3">
              {recentPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="d-flex align-items-center justify-content-between gap-3 p-2 rounded-3 hover-bg-light"
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="cp-avatar text-white"
                      style={{ width: 40, height: 40, backgroundColor: '#0F766E', fontSize: '0.82rem' }}
                    >
                      {getInitials(patient.fullName)}
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                        {patient.fullName}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {patient.gender} • {calculateAge(patient.dob)} yrs • {patient.phone}
                      </div>
                    </div>
                  </div>
                  <span className="text-muted small tabular-nums">
                    {formatDate(patient.registeredAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="cp-card h-100">
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <div>
                <h6 className="fw-bold mb-0 font-heading">Doctor Availability</h6>
                <small className="text-muted">Active roster and consultation schedule</small>
              </div>
              <Link to="/admin/doctors" className="btn btn-cp-outline btn-sm">
                Manage Doctors
              </Link>
            </div>
            <div className="p-3">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="d-flex align-items-center justify-content-between gap-3 p-2 rounded-3"
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="cp-avatar text-white"
                      style={{
                        width: 40,
                        height: 40,
                        backgroundColor: doc.avatarColor || '#2563EB',
                        fontSize: '0.82rem',
                      }}
                    >
                      {getInitials(doc.fullName)}
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                        {doc.fullName}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {doc.department} • {(doc.availableDays || []).join(', ')}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={doc.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
