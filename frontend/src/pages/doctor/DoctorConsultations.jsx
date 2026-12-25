import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { calculateAge, formatDate } from '../../utils/formatters.js';

const emptyRxRow = { medicine: '', dosage: '', frequency: '', duration: '' };

const ConsultationEditor = ({
  activeAppointment,
  activePatient,
  existingConsultation,
  doctorName,
  onSave,
  busy,
}) => {
  const [diagnosis, setDiagnosis] = useState(
    () => existingConsultation?.diagnosis || ''
  );
  const [notes, setNotes] = useState(() => existingConsultation?.notes || '');
  const [prescriptions, setPrescriptions] = useState(() =>
    existingConsultation?.prescriptions?.length
      ? existingConsultation.prescriptions
      : [{ ...emptyRxRow }]
  );
  const [errors, setErrors] = useState({});

  const handleRxChange = (idx, field, value) => {
    setPrescriptions((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const addRxRow = () => setPrescriptions((prev) => [...prev, { ...emptyRxRow }]);

  const removeRxRow = (idx) => {
    setPrescriptions((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!diagnosis.trim()) errs.diagnosis = 'Clinical diagnosis is required.';
    if (!notes.trim()) errs.notes = 'Consultation notes are required.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const cleanedRx = prescriptions.filter((r) => r.medicine.trim());
    await onSave({
      appointmentId: activeAppointment.id,
      diagnosis: diagnosis.trim(),
      notes: notes.trim(),
      prescriptions: cleanedRx,
      doctorName,
    });
  };

  return (
    <div className="cp-card p-4 mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-3 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge text-bg-primary">{activeAppointment.code}</span>
            <StatusBadge status={activeAppointment.status} />
          </div>
          <h5 className="fw-bold font-heading mb-1">{activeAppointment.patientName}</h5>
          {activePatient && (
            <div className="text-muted small">
              {activePatient.gender} • {calculateAge(activePatient.dob)} yrs • Phone:{' '}
              {activePatient.phone} • Blood Group: {activePatient.bloodGroup || 'N/A'}
            </div>
          )}
        </div>
        <div className="text-end small">
          <div className="text-muted">Scheduled Slot</div>
          <div className="fw-semibold tabular-nums">
            {formatDate(activeAppointment.date)} • {activeAppointment.time}
          </div>
        </div>
      </div>

      <div className="p-3 rounded-3 bg-light mb-4 small">
        <strong className="text-dark">Patient Reported Reason:</strong>{' '}
        <span className="text-secondary">{activeAppointment.reason}</span>
      </div>

      <form onSubmit={handleSave} noValidate>
        <FormInput
          label="Diagnosis"
          name="diagnosis"
          value={diagnosis}
          onChange={(e) => {
            setDiagnosis(e.target.value);
            if (errors.diagnosis) setErrors((p) => ({ ...p, diagnosis: '' }));
          }}
          error={errors.diagnosis}
          placeholder="Enter clinical diagnosis or impression"
          required
        />

        <FormInput
          label="Consultation Notes & Follow-up Plan"
          name="notes"
          type="textarea"
          rows={4}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (errors.notes) setErrors((p) => ({ ...p, notes: '' }));
          }}
          error={errors.notes}
          placeholder="Vitals, examination findings, diagnostic orders, and care instructions..."
          required
        />

        <div className="mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div>
              <label className="form-label fw-semibold mb-0" style={{ fontSize: '0.86rem' }}>
                Prescription Information{' '}
                <span className="badge text-bg-warning bg-opacity-25 text-dark ms-1">
                  Demo Only
                </span>
              </label>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                Sample structured prescription builder for clinical workflow demonstration.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-cp-outline btn-sm"
              onClick={addRxRow}
            >
              <i className="bi bi-plus-lg me-1" />
              Add Medication
            </button>
          </div>

          <div className="d-flex flex-column gap-2">
            {prescriptions.map((rx, idx) => (
              <div key={idx} className="row g-2 align-items-center p-2 rounded-3 border bg-light">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Medication name"
                    value={rx.medicine}
                    onChange={(e) => handleRxChange(idx, 'medicine', e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Dosage"
                    value={rx.dosage}
                    onChange={(e) => handleRxChange(idx, 'dosage', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Frequency"
                    value={rx.frequency}
                    onChange={(e) => handleRxChange(idx, 'frequency', e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Duration"
                    value={rx.duration}
                    onChange={(e) => handleRxChange(idx, 'duration', e.target.value)}
                  />
                </div>
                <div className="col-md-1 text-end">
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeRxRow(idx)}
                    disabled={prescriptions.length === 1}
                    title="Remove row"
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 pt-3 border-top">
          <button type="submit" className="btn btn-cp-primary px-4" disabled={busy}>
            {busy ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Saving...
              </>
            ) : (
              <>
                <i className="bi bi-check2-circle me-2" />
                Save Consultation & Mark Completed
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

const DoctorConsultations = () => {
  const { user } = useAuth();
  const { appointments, patients, consultations, saveConsultation, busy } = useClinic();
  const [searchParams, setSearchParams] = useSearchParams();

  const myAppointments = useMemo(() => {
    const docId = user?.doctorId || user?.id;
    return appointments.filter(
      (a) =>
        (a.doctorId === docId || a.doctorName === user?.fullName) &&
        ['Approved', 'Completed', 'Pending'].includes(a.status)
    );
  }, [appointments, user]);

  const paramId = searchParams.get('appointmentId');
  const [selectedAptId, setSelectedAptId] = useState(() => paramId || '');

  const effectiveAptId = paramId || selectedAptId || myAppointments[0]?.id || '';

  const activeAppointment = useMemo(
    () => myAppointments.find((a) => a.id === effectiveAptId) || myAppointments[0] || null,
    [myAppointments, effectiveAptId]
  );

  const activePatient = useMemo(() => {
    if (!activeAppointment) return null;
    return patients.find((p) => p.id === activeAppointment.patientId) || null;
  }, [activeAppointment, patients]);

  return (
    <DashboardLayout pageTitle="Consultations">
      {!activeAppointment ? (
        <div className="cp-card">
          <EmptyState
            icon="bi-clipboard2-pulse"
            title="No active appointments for consultation"
            description="Approved or completed appointments assigned to you will appear here."
          />
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="cp-card p-3">
              <h6 className="fw-bold font-heading px-2 pt-2 mb-3">
                Select Appointment
              </h6>
              <div className="d-flex flex-column gap-2">
                {myAppointments.map((apt) => {
                  const isActive = apt.id === activeAppointment.id;
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => {
                        setSelectedAptId(apt.id);
                        setSearchParams({ appointmentId: apt.id });
                      }}
                      className={`text-start p-3 rounded-3 border transition-all ${
                        isActive ? 'border-primary bg-primary bg-opacity-10' : 'bg-white'
                      }`}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-bold small text-primary tabular-nums">{apt.code}</span>
                        <StatusBadge status={apt.status} />
                      </div>
                      <div className="fw-semibold">{apt.patientName}</div>
                      <div className="text-muted small">
                        {formatDate(apt.date)} • {apt.time}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <ConsultationEditor
              key={activeAppointment.id}
              activeAppointment={activeAppointment}
              activePatient={activePatient}
              existingConsultation={consultations[activeAppointment.id]}
              doctorName={user?.fullName}
              onSave={saveConsultation}
              busy={busy}
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DoctorConsultations;
