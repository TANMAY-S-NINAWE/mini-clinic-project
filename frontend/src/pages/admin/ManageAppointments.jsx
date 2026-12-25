import React, { useMemo, useState } from 'react';
import ConfirmationDialog from '../../components/common/ConfirmationDialog.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

const ManageAppointments = () => {
  const {
    appointments,
    doctors,
    consultations,
    updateAppointmentStatus,
    cancelAppointment,
    busy,
  } = useClinic();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [dateFilter, setDateFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [viewingApt, setViewingApt] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchesSearch =
        !q ||
        apt.code.toLowerCase().includes(q) ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.doctorName.toLowerCase().includes(q) ||
        apt.department.toLowerCase().includes(q) ||
        apt.reason.toLowerCase().includes(q);
      const matchesDate = !dateFilter || apt.date === dateFilter;
      const matchesDoctor = !doctorFilter || apt.doctorId === doctorFilter;
      const matchesStatus = !statusFilter || apt.status === statusFilter;
      return matchesSearch && matchesDate && matchesDoctor && matchesStatus;
    });
  }, [appointments, debouncedSearch, dateFilter, doctorFilter, statusFilter]);

  const executePendingAction = async () => {
    if (!pendingAction) return;
    const { appointment, nextStatus } = pendingAction;
    if (nextStatus === 'Cancelled') {
      await cancelAppointment(appointment.id, 'Cancelled by clinic administrator');
    } else {
      await updateAppointmentStatus(appointment.id, nextStatus);
    }
    setPendingAction(null);
  };

  const columns = [
    {
      key: 'code',
      label: 'Appointment ID',
      render: (row) => <span className="fw-bold tabular-nums text-primary">{row.code}</span>,
    },
    { key: 'patientName', label: 'Patient', render: (row) => <span className="fw-semibold">{row.patientName}</span> },
    { key: 'doctorName', label: 'Doctor' },
    { key: 'department', label: 'Department' },
    { key: 'date', label: 'Date', render: (row) => <span className="tabular-nums">{formatDate(row.date)}</span> },
    { key: 'time', label: 'Time', render: (row) => <span className="tabular-nums">{row.time}</span> },
    {
      key: 'reason',
      label: 'Reason',
      render: (row) => (
        <span className="text-muted d-inline-block text-truncate" style={{ maxWidth: 180 }} title={row.reason}>
          {row.reason}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="d-flex flex-wrap gap-1">
          <button
            type="button"
            className="btn btn-cp-outline btn-sm"
            title="View Details"
            onClick={() => setViewingApt(row)}
          >
            <i className="bi bi-eye" />
          </button>
          {row.status === 'Pending' && (
            <>
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                title="Approve"
                onClick={() => setPendingAction({ appointment: row, nextStatus: 'Approved' })}
              >
                <i className="bi bi-check-lg" />
              </button>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                title="Reject"
                onClick={() => setPendingAction({ appointment: row, nextStatus: 'Rejected' })}
              >
                <i className="bi bi-slash-circle" />
              </button>
            </>
          )}
          {['Pending', 'Approved'].includes(row.status) && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              title="Cancel"
              onClick={() => setPendingAction({ appointment: row, nextStatus: 'Cancelled' })}
            >
              <i className="bi bi-x-lg" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const resetFilters = () => {
    setSearch('');
    setDateFilter('');
    setDoctorFilter('');
    setStatusFilter('');
  };

  return (
    <DashboardLayout pageTitle="Manage Appointments">
      <div className="cp-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 className="fw-bold font-heading mb-1">All Clinic Appointments</h5>
            <p className="text-muted small mb-0">
              Review appointment requests, approve/reject triage bookings, or cancel slots.
            </p>
          </div>
          {(search || dateFilter || doctorFilter || statusFilter) && (
            <button type="button" className="btn btn-cp-outline btn-sm" onClick={resetFilters}>
              <i className="bi bi-arrow-counterclockwise me-1" />
              Reset Filters
            </button>
          )}
        </div>

        <div className="row g-3">
          <div className="col-lg-4">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search ID, patient, doctor, reason..."
            />
          </div>
          <div className="col-sm-4 col-lg-2">
            <input
              type="date"
              className="form-control"
              style={{ borderRadius: 10, height: 42 }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by date"
            />
          </div>
          <div className="col-sm-4 col-lg-3">
            <select
              className="form-select"
              style={{ borderRadius: 10, height: 42 }}
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
            >
              <option value="">All Doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-4 col-lg-3">
            <select
              className="form-select"
              style={{ borderRadius: 10, height: 42 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              {['Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="cp-card">
        <DataTable
          columns={columns}
          data={filtered}
          emptyTitle="No appointments match filters"
          emptyDescription="Adjust date, doctor, or status filters to see appointments."
        />
      </div>

      <Modal
        isOpen={Boolean(viewingApt)}
        onClose={() => setViewingApt(null)}
        title={`Appointment ${viewingApt?.code || ''}`}
        subtitle={viewingApt ? `${viewingApt.department} • ${formatDate(viewingApt.date)} at ${viewingApt.time}` : ''}
      >
        {viewingApt && (
          <div className="d-flex flex-column gap-3 small">
            <div className="d-flex justify-content-between align-items-center p-3 rounded-3 bg-light">
              <div>
                <div className="text-muted">Current Status</div>
                <div className="mt-1">
                  <StatusBadge status={viewingApt.status} />
                </div>
              </div>
              <div className="text-end">
                <div className="text-muted">Consultation Fee</div>
                <div className="fw-bold text-success fs-6">{formatCurrency(viewingApt.fee)}</div>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-6">
                <div className="text-muted">Patient</div>
                <div className="fw-semibold">{viewingApt.patientName}</div>
              </div>
              <div className="col-6">
                <div className="text-muted">Assigned Doctor</div>
                <div className="fw-semibold">{viewingApt.doctorName}</div>
              </div>
              <div className="col-12">
                <div className="text-muted">Visit Reason</div>
                <div className="fw-medium">{viewingApt.reason}</div>
              </div>
            </div>

            {consultations[viewingApt.id] && (
              <div className="p-3 rounded-3 border bg-white">
                <div className="fw-bold text-primary mb-2">
                  <i className="bi bi-clipboard2-pulse me-1" />
                  Consultation Summary
                </div>
                <div className="mb-1">
                  <strong>Diagnosis:</strong> {consultations[viewingApt.id].diagnosis}
                </div>
                <div className="text-muted">{consultations[viewingApt.id].notes}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={executePendingAction}
        title={`${pendingAction?.nextStatus} Appointment`}
        message={`Confirm changing appointment ${pendingAction?.appointment?.code} (${pendingAction?.appointment?.patientName}) to ${pendingAction?.nextStatus}?`}
        confirmText={`Yes, ${pendingAction?.nextStatus}`}
        variant={
          pendingAction?.nextStatus === 'Approved'
            ? 'primary'
            : pendingAction?.nextStatus === 'Cancelled'
            ? 'warning'
            : 'danger'
        }
        loading={busy}
      />
    </DashboardLayout>
  );
};

export default ManageAppointments;
