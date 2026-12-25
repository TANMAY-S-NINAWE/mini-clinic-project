import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationDialog from '../../components/common/ConfirmationDialog.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { calculateAge, formatDate } from '../../utils/formatters.js';

const DoctorAppointments = () => {
  const { user } = useAuth();
  const { appointments, patients, updateAppointmentStatus, busy } = useClinic();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedPatientApt, setSelectedPatientApt] = useState(null);
  const [confirmDecision, setConfirmDecision] = useState(null);

  const myAppointments = useMemo(() => {
    const docId = user?.doctorId || user?.id;
    const q = debouncedSearch.trim().toLowerCase();
    return appointments.filter((apt) => {
      const belongs = apt.doctorId === docId || apt.doctorName === user?.fullName;
      if (!belongs) return false;
      const matchesSearch =
        !q ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.code.toLowerCase().includes(q) ||
        apt.reason.toLowerCase().includes(q);
      const matchesDate = !dateFilter || apt.date === dateFilter;
      const matchesStatus = !statusFilter || apt.status === statusFilter;
      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [appointments, user, debouncedSearch, dateFilter, statusFilter]);

  const patientRecord = useMemo(() => {
    if (!selectedPatientApt) return null;
    return patients.find((p) => p.id === selectedPatientApt.patientId) || null;
  }, [patients, selectedPatientApt]);

  const columns = [
    {
      key: 'code',
      label: 'ID',
      render: (row) => <span className="fw-bold text-primary tabular-nums">{row.code}</span>,
    },
    {
      key: 'patientName',
      label: 'Patient',
      render: (row) => <span className="fw-semibold">{row.patientName}</span>,
    },
    {
      key: 'date',
      label: 'Date & Time',
      render: (row) => (
        <div className="tabular-nums">
          <div>{formatDate(row.date)}</div>
          <div className="text-muted small">{row.time}</div>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Visit Reason',
      render: (row) => (
        <span className="text-muted d-inline-block text-truncate" style={{ maxWidth: 230 }}>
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
            title="Patient & Appointment Details"
            onClick={() => setSelectedPatientApt(row)}
          >
            <i className="bi bi-person-lines-fill me-1" />
            Details
          </button>
          {row.status === 'Pending' && (
            <>
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={() => setConfirmDecision({ appointment: row, status: 'Approved' })}
              >
                Approve
              </button>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => setConfirmDecision({ appointment: row, status: 'Rejected' })}
              >
                Reject
              </button>
            </>
          )}
          {row.status === 'Approved' && (
            <button
              type="button"
              className="btn btn-cp-secondary btn-sm"
              onClick={() => navigate(`/doctor/consultations?appointmentId=${row.id}`)}
            >
              <i className="bi bi-clipboard2-pulse me-1" />
              Consult
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout pageTitle="My Appointments">
      <div className="cp-card p-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-5">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search patient name, appointment ID, or reason..."
            />
          </div>
          <div className="col-sm-6 col-lg-3">
            <input
              type="date"
              className="form-control"
              style={{ borderRadius: 10, height: 42 }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
          <div className="col-sm-6 col-lg-4">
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
          data={myAppointments}
          emptyTitle="No assigned appointments found"
          emptyDescription="No appointments match the selected date or status filter."
        />
      </div>

      <Modal
        isOpen={Boolean(selectedPatientApt)}
        onClose={() => setSelectedPatientApt(null)}
        title="Appointment & Patient Details"
        subtitle={selectedPatientApt ? `${selectedPatientApt.code} • ${formatDate(selectedPatientApt.date)} at ${selectedPatientApt.time}` : ''}
      >
        {selectedPatientApt && (
          <div className="d-flex flex-column gap-3 small">
            <div className="p-3 rounded-3 bg-light d-flex justify-content-between align-items-center">
              <div>
                <div className="fw-bold fs-6">{selectedPatientApt.patientName}</div>
                {patientRecord && (
                  <div className="text-muted">
                    {patientRecord.gender} • {calculateAge(patientRecord.dob)} yrs • {patientRecord.phone}
                  </div>
                )}
              </div>
              <StatusBadge status={selectedPatientApt.status} />
            </div>

            {patientRecord && (
              <div className="row g-2">
                <div className="col-sm-6">
                  <div className="text-muted">Email</div>
                  <div className="fw-semibold">{patientRecord.email}</div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted">Blood Group</div>
                  <div className="fw-semibold">{patientRecord.bloodGroup || 'Not recorded'}</div>
                </div>
                <div className="col-12">
                  <div className="text-muted">Address</div>
                  <div className="fw-medium">{patientRecord.address}</div>
                </div>
              </div>
            )}

            <div className="border-top pt-3">
              <div className="text-muted mb-1">Chief Complaint / Reason</div>
              <div className="fw-medium">{selectedPatientApt.reason}</div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmDecision)}
        onClose={() => setConfirmDecision(null)}
        onConfirm={async () => {
          await updateAppointmentStatus(confirmDecision.appointment.id, confirmDecision.status);
          setConfirmDecision(null);
        }}
        title={`${confirmDecision?.status} Appointment`}
        message={`Confirm setting ${confirmDecision?.appointment?.code} (${confirmDecision?.appointment?.patientName}) to ${confirmDecision?.status}?`}
        confirmText={confirmDecision?.status}
        variant={confirmDecision?.status === 'Approved' ? 'primary' : 'danger'}
        loading={busy}
      />
    </DashboardLayout>
  );
};

export default DoctorAppointments;
