import React, { useMemo, useState } from 'react';
import DataTable from '../../components/common/DataTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import PatientFormModal from '../../components/forms/PatientFormModal.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { calculateAge, formatDate, getInitials } from '../../utils/formatters.js';

const ManagePatients = () => {
  const { patients, appointments, updatePatient, busy } = useClinic();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [viewingPatient, setViewingPatient] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);

  const filteredPatients = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
    );
  }, [patients, debouncedSearch]);

  const patientHistory = useMemo(() => {
    if (!viewingPatient) return [];
    return appointments.filter((a) => a.patientId === viewingPatient.id);
  }, [appointments, viewingPatient]);

  const columns = [
    {
      key: 'fullName',
      label: 'Patient',
      render: (row) => (
        <div className="d-flex align-items-center gap-3">
          <div
            className="cp-avatar text-white"
            style={{ width: 38, height: 38, backgroundColor: '#0F766E', fontSize: '0.8rem' }}
          >
            {getInitials(row.fullName)}
          </div>
          <div>
            <div className="fw-semibold">{row.fullName}</div>
            <div className="text-muted" style={{ fontSize: '0.76rem' }}>{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (row) => <span className="tabular-nums">{row.phone}</span>,
    },
    {
      key: 'demographics',
      label: 'Age / Gender',
      render: (row) => (
        <span>
          {calculateAge(row.dob)} yrs • {row.gender}
        </span>
      ),
    },
    {
      key: 'address',
      label: 'Address',
      render: (row) => (
        <span className="text-muted d-inline-block text-truncate" style={{ maxWidth: 220 }}>
          {row.address}
        </span>
      ),
    },
    {
      key: 'visits',
      label: 'Visits',
      render: (row) => {
        const count = appointments.filter((a) => a.patientId === row.id).length;
        return <span className="badge rounded-pill text-bg-light border tabular-nums">{count}</span>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="d-flex gap-1">
          <button
            type="button"
            className="btn btn-cp-outline btn-sm"
            onClick={() => setViewingPatient(row)}
          >
            <i className="bi bi-eye me-1" />
            View
          </button>
          <button
            type="button"
            className="btn btn-cp-outline btn-sm"
            onClick={() => setEditingPatient(row)}
          >
            <i className="bi bi-pencil me-1" />
            Edit
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout pageTitle="Manage Patients">
      <div className="cp-card p-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-md-6">
            <h5 className="fw-bold font-heading mb-1">Registered Patients</h5>
            <p className="text-muted small mb-0">
              Search outpatient profiles, edit demographics, and review appointment history.
            </p>
          </div>
          <div className="col-md-6">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search patient by name, email, or phone..."
            />
          </div>
        </div>
      </div>

      <div className="cp-card">
        <DataTable
          columns={columns}
          data={filteredPatients}
          emptyTitle="No patients found"
          emptyDescription="Try searching with a different patient name, phone, or email."
        />
      </div>

      <Modal
        isOpen={Boolean(viewingPatient)}
        onClose={() => setViewingPatient(null)}
        title={viewingPatient?.fullName || 'Patient Profile'}
        subtitle={viewingPatient ? `Patient ID: ${viewingPatient.id} • Registered ${formatDate(viewingPatient.registeredAt)}` : ''}
        size="lg"
      >
        {viewingPatient && (
          <div>
            <div className="row g-3 p-3 rounded-3 bg-light mb-4 small">
              <div className="col-sm-6 col-md-4">
                <div className="text-muted">Email</div>
                <div className="fw-semibold">{viewingPatient.email}</div>
              </div>
              <div className="col-sm-6 col-md-4">
                <div className="text-muted">Phone</div>
                <div className="fw-semibold">{viewingPatient.phone}</div>
              </div>
              <div className="col-sm-6 col-md-4">
                <div className="text-muted">DOB & Gender</div>
                <div className="fw-semibold">
                  {formatDate(viewingPatient.dob)} ({viewingPatient.gender})
                </div>
              </div>
              <div className="col-12">
                <div className="text-muted">Address</div>
                <div className="fw-semibold">{viewingPatient.address}</div>
              </div>
            </div>

            <h6 className="fw-bold mb-3">Appointment History ({patientHistory.length})</h6>
            {patientHistory.length === 0 ? (
              <div className="text-muted small py-3 text-center border rounded-3">
                No appointments recorded for this patient yet.
              </div>
            ) : (
              <div className="list-group">
                {patientHistory.map((apt) => (
                  <div key={apt.id} className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                      <div className="fw-semibold small">
                        {apt.code} — {apt.doctorName} ({apt.department})
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {formatDate(apt.date)} at {apt.time} • {apt.reason}
                      </div>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <PatientFormModal
        isOpen={Boolean(editingPatient)}
        onClose={() => setEditingPatient(null)}
        patient={editingPatient}
        onSubmit={updatePatient}
        busy={busy}
      />
    </DashboardLayout>
  );
};

export default ManagePatients;
