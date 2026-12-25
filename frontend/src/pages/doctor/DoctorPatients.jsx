import React, { useMemo, useState } from 'react';
import Modal from '../../components/common/Modal.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { calculateAge, formatDate, getInitials } from '../../utils/formatters.js';

const DoctorPatients = () => {
  const { user } = useAuth();
  const { appointments, patients, consultations } = useClinic();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const doctorPatients = useMemo(() => {
    const docId = user?.doctorId || user?.id;
    const assignedApts = appointments.filter(
      (a) => a.doctorId === docId || a.doctorName === user?.fullName
    );
    const patientIds = new Set(assignedApts.map((a) => a.patientId));
    const q = debouncedSearch.trim().toLowerCase();

    return patients
      .filter((p) => patientIds.has(p.id))
      .filter(
        (p) =>
          !q ||
          p.fullName.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
      )
      .map((p) => ({
        ...p,
        visits: assignedApts.filter((a) => a.patientId === p.id),
      }));
  }, [appointments, patients, user, debouncedSearch]);

  return (
    <DashboardLayout pageTitle="Patient Details">
      <div className="cp-card p-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-md-6">
            <h5 className="fw-bold font-heading mb-1">My Patient Roster</h5>
            <p className="text-muted small mb-0">
              Review clinical profiles and past consultations for your assigned patients.
            </p>
          </div>
          <div className="col-md-6">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search patient by name or email..."
            />
          </div>
        </div>
      </div>

      <div className="row g-3">
        {doctorPatients.map((patient) => (
          <div key={patient.id} className="col-md-6 col-xl-4">
            <div className="cp-card cp-card-hover p-4 h-100 d-flex flex-column">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="cp-avatar text-white"
                  style={{ width: 48, height: 48, backgroundColor: '#0F766E' }}
                >
                  {getInitials(patient.fullName)}
                </div>
                <div>
                  <h6 className="fw-bold mb-0">{patient.fullName}</h6>
                  <div className="text-muted small">
                    {patient.gender} • {calculateAge(patient.dob)} yrs • Blood: {patient.bloodGroup || 'N/A'}
                  </div>
                </div>
              </div>

              <div className="small text-muted mb-3 flex-grow-1">
                <div><i className="bi bi-telephone me-2" />{patient.phone}</div>
                <div><i className="bi bi-envelope me-2" />{patient.email}</div>
                <div className="mt-2 text-dark fw-medium">
                  {patient.visits.length} appointment(s) with you
                </div>
              </div>

              <button
                type="button"
                className="btn btn-cp-outline btn-sm w-100"
                onClick={() => setSelectedPatient(patient)}
              >
                <i className="bi bi-file-medical me-1" />
                View Medical History
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        title={selectedPatient?.fullName || 'Patient Record'}
        subtitle={
          selectedPatient
            ? `${selectedPatient.gender} • DOB ${formatDate(selectedPatient.dob)} • ${selectedPatient.phone}`
            : ''
        }
        size="lg"
      >
        {selectedPatient && (
          <div className="d-flex flex-column gap-3">
            {selectedPatient.visits.map((apt) => {
              const consult = consultations[apt.id];
              return (
                <div key={apt.id} className="p-3 rounded-3 border">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-bold small">
                      {apt.code} • {formatDate(apt.date)} ({apt.time})
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                  <div className="small text-muted mb-2">
                    <strong>Reason:</strong> {apt.reason}
                  </div>
                  {consult && (
                    <div className="p-2 rounded bg-light small">
                      <div><strong>Diagnosis:</strong> {consult.diagnosis}</div>
                      <div className="text-muted mt-1">{consult.notes}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default DoctorPatients;
