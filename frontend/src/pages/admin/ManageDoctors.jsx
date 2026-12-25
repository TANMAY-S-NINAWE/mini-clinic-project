import React, { useMemo, useState } from 'react';
import ConfirmationDialog from '../../components/common/ConfirmationDialog.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DoctorFormModal from '../../components/forms/DoctorFormModal.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { DEPARTMENTS } from '../../data/mockData.js';
import useDebounce from '../../hooks/useDebounce.js';
import { formatCurrency, getInitials } from '../../utils/formatters.js';

const ManageDoctors = () => {
  const { doctors, addDoctor, updateDoctor, toggleDoctorStatus, busy } = useClinic();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [specFilter, setSpecFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [viewingDoctor, setViewingDoctor] = useState(null);
  const [confirmDoctor, setConfirmDoctor] = useState(null);

  const specializations = useMemo(
    () => Array.from(new Set(doctors.map((d) => d.specialization))),
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.fullName.toLowerCase().includes(q) ||
        doc.email.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.department.toLowerCase().includes(q);
      const matchesDept = !departmentFilter || doc.department === departmentFilter;
      const matchesSpec = !specFilter || doc.specialization === specFilter;
      return matchesSearch && matchesDept && matchesSpec;
    });
  }, [doctors, debouncedSearch, departmentFilter, specFilter]);

  const handleSaveDoctor = async (formValues) => {
    if (editingDoctor) {
      await updateDoctor(editingDoctor.id, formValues);
    } else {
      await addDoctor(formValues);
    }
  };

  const columns = [
    {
      key: 'fullName',
      label: 'Doctor',
      render: (row) => (
        <div className="d-flex align-items-center gap-3">
          <div
            className="cp-avatar text-white"
            style={{ width: 38, height: 38, backgroundColor: row.avatarColor || '#2563EB', fontSize: '0.8rem' }}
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
      key: 'department',
      label: 'Department & Spec',
      render: (row) => (
        <div>
          <div className="fw-medium">{row.department}</div>
          <div className="text-muted" style={{ fontSize: '0.76rem' }}>{row.specialization}</div>
        </div>
      ),
    },
    {
      key: 'experience',
      label: 'Experience',
      render: (row) => (
        <span className="tabular-nums">
          {row.experience} yrs • {row.qualification}
        </span>
      ),
    },
    {
      key: 'consultationFee',
      label: 'Fee',
      render: (row) => (
        <span className="fw-semibold tabular-nums text-success">
          {formatCurrency(row.consultationFee)}
        </span>
      ),
    },
    {
      key: 'availableDays',
      label: 'Availability',
      render: (row) => (
        <div style={{ maxWidth: 180 }}>
          <div className="small fw-medium">{(row.availableDays || []).join(', ')}</div>
          <div className="text-muted" style={{ fontSize: '0.73rem' }}>
            {(row.timeSlots || []).length} slots/day
          </div>
        </div>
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
        <div className="d-flex gap-1">
          <button
            type="button"
            className="btn btn-cp-outline btn-sm"
            title="View Profile"
            onClick={() => setViewingDoctor(row)}
          >
            <i className="bi bi-eye" />
          </button>
          <button
            type="button"
            className="btn btn-cp-outline btn-sm"
            title="Edit Doctor"
            onClick={() => {
              setEditingDoctor(row);
              setFormOpen(true);
            }}
          >
            <i className="bi bi-pencil" />
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              row.status === 'Active' ? 'btn-outline-danger' : 'btn-outline-success'
            }`}
            title={row.status === 'Active' ? 'Deactivate' : 'Activate'}
            onClick={() => setConfirmDoctor(row)}
          >
            <i className={`bi ${row.status === 'Active' ? 'bi-pause-circle' : 'bi-play-circle'}`} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout pageTitle="Manage Doctors">
      <div className="cp-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div>
            <h5 className="fw-bold font-heading mb-1">Medical Staff Directory</h5>
            <p className="text-muted small mb-0">
              Add specialists, update consultation fees, manage schedules, and toggle active status.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-cp-primary"
            onClick={() => {
              setEditingDoctor(null);
              setFormOpen(true);
            }}
          >
            <i className="bi bi-plus-lg me-2" />
            Add Doctor
          </button>
        </div>

        <div className="row g-3">
          <div className="col-md-5">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search by doctor name, email, or department..."
            />
          </div>
          <div className="col-sm-6 col-md-3">
            <select
              className="form-select"
              style={{ borderRadius: 10, height: 42 }}
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-md-4">
            <select
              className="form-select"
              style={{ borderRadius: 10, height: 42 }}
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
            >
              <option value="">All Specializations</option>
              {specializations.map((s) => (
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
          data={filteredDoctors}
          emptyTitle="No doctors match your filters"
          emptyDescription="Reset search or department filters to view all clinic doctors."
        />
      </div>

      <DoctorFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialDoctor={editingDoctor}
        onSubmit={handleSaveDoctor}
        busy={busy}
      />

      <Modal
        isOpen={Boolean(viewingDoctor)}
        onClose={() => setViewingDoctor(null)}
        title={viewingDoctor?.fullName || 'Doctor Profile'}
        subtitle={viewingDoctor ? `${viewingDoctor.department} • ${viewingDoctor.specialization}` : ''}
      >
        {viewingDoctor && (
          <div className="d-flex flex-column gap-3">
            <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-light">
              <div
                className="cp-avatar text-white"
                style={{ width: 56, height: 56, backgroundColor: viewingDoctor.avatarColor || '#2563EB', fontSize: '1.1rem' }}
              >
                {getInitials(viewingDoctor.fullName)}
              </div>
              <div className="flex-grow-1">
                <div className="fw-bold">{viewingDoctor.fullName}</div>
                <div className="text-muted small">{viewingDoctor.qualification} • {viewingDoctor.experience} Years Exp.</div>
              </div>
              <StatusBadge status={viewingDoctor.status} />
            </div>

            <div className="row g-3 small">
              <div className="col-sm-6">
                <div className="text-muted">Email</div>
                <div className="fw-semibold">{viewingDoctor.email}</div>
              </div>
              <div className="col-sm-6">
                <div className="text-muted">Phone</div>
                <div className="fw-semibold">{viewingDoctor.phone}</div>
              </div>
              <div className="col-sm-6">
                <div className="text-muted">Consultation Fee</div>
                <div className="fw-semibold text-success">{formatCurrency(viewingDoctor.consultationFee)}</div>
              </div>
              <div className="col-sm-6">
                <div className="text-muted">Available Days</div>
                <div className="fw-semibold">{(viewingDoctor.availableDays || []).join(', ')}</div>
              </div>
              <div className="col-12">
                <div className="text-muted mb-1">Time Slots</div>
                <div className="d-flex flex-wrap gap-1">
                  {(viewingDoctor.timeSlots || []).map((slot) => (
                    <span key={slot} className="badge text-bg-light border">
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
              {viewingDoctor.bio && (
                <div className="col-12">
                  <div className="text-muted">Clinical Summary</div>
                  <div>{viewingDoctor.bio}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmDoctor)}
        onClose={() => setConfirmDoctor(null)}
        onConfirm={async () => {
          await toggleDoctorStatus(confirmDoctor);
          setConfirmDoctor(null);
        }}
        title={confirmDoctor?.status === 'Active' ? 'Deactivate Doctor' : 'Activate Doctor'}
        message={
          confirmDoctor?.status === 'Active'
            ? `Deactivating ${confirmDoctor?.fullName} will prevent patients from booking new appointments with them.`
            : `Re-activate ${confirmDoctor?.fullName} so patients can schedule appointments again?`
        }
        confirmText={confirmDoctor?.status === 'Active' ? 'Deactivate' : 'Activate'}
        variant={confirmDoctor?.status === 'Active' ? 'danger' : 'primary'}
        loading={busy}
      />
    </DashboardLayout>
  );
};

export default ManageDoctors;
