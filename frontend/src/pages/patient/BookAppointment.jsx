import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FormInput from '../../components/forms/FormInput.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { DEPARTMENTS } from '../../data/mockData.js';
import { formatCurrency, formatDate, getTodayISO } from '../../utils/formatters.js';

const STEPS = [
  { num: 1, label: 'Department & Doctor' },
  { num: 2, label: 'Date & Time Slot' },
  { num: 3, label: 'Visit Reason' },
  { num: 4, label: 'Review & Confirm' },
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const BookAppointment = () => {
  const { user } = useAuth();
  const { doctors, appointments, bookAppointment, busy } = useClinic();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const preselectedDocId = searchParams.get('doctorId');
  const preselectedDoc = doctors.find(
    (d) => d.id === preselectedDocId && d.status === 'Active'
  );

  const [step, setStep] = useState(1);
  const [department, setDepartment] = useState(() => preselectedDoc?.department || '');
  const [doctorId, setDoctorId] = useState(() => preselectedDoc?.id || '');
  const [date, setDate] = useState(() => getTodayISO());
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [stepError, setStepError] = useState('');

  const activeDoctors = useMemo(
    () =>
      doctors.filter(
        (d) => d.status === 'Active' && (!department || d.department === department)
      ),
    [doctors, department]
  );

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === doctorId) || null,
    [doctors, doctorId]
  );

  const dayOfWeek = useMemo(() => {
    if (!date) return '';
    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? '' : WEEKDAY_NAMES[parsed.getDay()];
  }, [date]);

  const isDoctorAvailableOnDate = useMemo(() => {
    if (!selectedDoctor || !dayOfWeek) return false;
    return (selectedDoctor.availableDays || []).includes(dayOfWeek);
  }, [selectedDoctor, dayOfWeek]);

  const bookedSlotsForDoctorDate = useMemo(() => {
    if (!selectedDoctor || !date) return new Set();
    return new Set(
      appointments
        .filter(
          (a) =>
            a.doctorId === selectedDoctor.id &&
            a.date === date &&
            !['Cancelled', 'Rejected'].includes(a.status)
        )
        .map((a) => a.time)
    );
  }, [appointments, selectedDoctor, date]);

  const goNext = () => {
    setStepError('');
    if (step === 1) {
      if (!selectedDoctor) {
        setStepError('Please select an active specialist to continue.');
        return;
      }
    }
    if (step === 2) {
      if (!date) {
        setStepError('Please select a preferred appointment date.');
        return;
      }
      if (!isDoctorAvailableOnDate) {
        setStepError(
          `${selectedDoctor.fullName} is not available on ${dayOfWeek}. Please select one of: ${selectedDoctor.availableDays.join(', ')}.`
        );
        return;
      }
      if (!timeSlot || bookedSlotsForDoctorDate.has(timeSlot)) {
        setStepError('Please select an available consultation time slot.');
        return;
      }
    }
    if (step === 3) {
      if (!reason.trim() || reason.trim().length < 5) {
        setStepError('Please describe your symptoms or reason for visiting (at least 5 characters).');
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleConfirmBooking = async () => {
    if (!selectedDoctor) return;
    await bookAppointment({
      patientId: user?.patientId || user?.id,
      patientName: user?.fullName,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.fullName,
      department: selectedDoctor.department,
      date,
      time: timeSlot,
      reason: reason.trim(),
      fee: selectedDoctor.consultationFee,
    });
    navigate('/patient/appointments');
  };

  return (
    <DashboardLayout pageTitle="Book Appointment">
      <div className="cp-card p-4 mb-4">
        <div className="cp-stepper overflow-auto pb-1">
          {STEPS.map((item, idx) => {
            const stateClass =
              step === item.num ? 'active' : step > item.num ? 'done' : '';
            return (
              <React.Fragment key={item.num}>
                <div className={`cp-step-item ${stateClass}`}>
                  <div className="cp-step-circle">
                    {step > item.num ? <i className="bi bi-check-lg" /> : item.num}
                  </div>
                  <div className="d-none d-sm-block">
                    <div className="small fw-bold" style={{ whiteSpace: 'nowrap' }}>
                      {item.label}
                    </div>
                  </div>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`cp-step-line ${step > item.num ? 'done' : ''}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="cp-card p-4">
        {stepError && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">
            <i className="bi bi-exclamation-triangle-fill me-2" />
            {stepError}
          </div>
        )}

        {step === 1 && (
          <div>
            <h5 className="fw-bold font-heading mb-1">Step 1: Choose Department & Specialist</h5>
            <p className="text-muted small mb-4">
              Filter by medical department and pick an available doctor.
            </p>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <FormInput
                  label="Department"
                  name="department"
                  type="select"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    setDoctorId('');
                    setTimeSlot('');
                  }}
                  options={DEPARTMENTS}
                  placeholder="All Departments"
                />
              </div>
              <div className="col-md-6">
                <FormInput
                  label="Specialist Doctor"
                  name="doctorId"
                  type="select"
                  value={doctorId}
                  onChange={(e) => {
                    setDoctorId(e.target.value);
                    setTimeSlot('');
                  }}
                  options={activeDoctors.map((d) => ({
                    value: d.id,
                    label: `${d.fullName} — ${d.department} (${formatCurrency(d.consultationFee)})`,
                  }))}
                  placeholder="Select a doctor"
                  required
                />
              </div>
            </div>

            {selectedDoctor && (
              <div className="p-3 rounded-3 bg-light border d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <div className="fw-bold">{selectedDoctor.fullName}</div>
                  <div className="text-primary small fw-semibold">{selectedDoctor.specialization}</div>
                  <div className="text-muted small">
                    Available Days: {selectedDoctor.availableDays.join(', ')}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-muted small">Consultation Fee</div>
                  <div className="fw-bold text-success fs-5">
                    {formatCurrency(selectedDoctor.consultationFee)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && selectedDoctor && (
          <div>
            <h5 className="fw-bold font-heading mb-1">Step 2: Select Date & Time Slot</h5>
            <p className="text-muted small mb-4">
              {selectedDoctor.fullName} consults on{' '}
              <strong>{selectedDoctor.availableDays.join(', ')}</strong>. Already booked slots are disabled.
            </p>

            <div className="row g-4">
              <div className="col-md-4">
                <FormInput
                  label="Appointment Date"
                  name="date"
                  type="date"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTimeSlot('');
                    setStepError('');
                  }}
                  required
                />
                {date && (
                  <div className={`small fw-semibold ${isDoctorAvailableOnDate ? 'text-success' : 'text-danger'}`}>
                    <i className={`bi ${isDoctorAvailableOnDate ? 'bi-check-circle' : 'bi-x-circle'} me-1`} />
                    {dayOfWeek}:{' '}
                    {isDoctorAvailableOnDate ? 'Doctor is available' : 'Doctor not in clinic on this day'}
                  </div>
                )}
              </div>

              <div className="col-md-8">
                <label className="form-label fw-semibold small mb-2">
                  Available Time Slots
                </label>
                {!isDoctorAvailableOnDate ? (
                  <div className="p-3 rounded-3 border bg-light text-muted small">
                    Select one of {selectedDoctor.fullName}&apos;s clinic days ({selectedDoctor.availableDays.join(', ')}) to view open slots.
                  </div>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {selectedDoctor.timeSlots.map((slot) => {
                      const isBooked = bookedSlotsForDoctorDate.has(slot);
                      const isSelected = timeSlot === slot && !isBooked;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setTimeSlot(slot)}
                          className={`cp-slot-btn ${isSelected ? 'selected' : ''}`}
                          title={isBooked ? 'Already booked' : 'Available slot'}
                        >
                          {slot} {isBooked ? '(Booked)' : ''}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h5 className="fw-bold font-heading mb-1">Step 3: Reason for Visit</h5>
            <p className="text-muted small mb-4">
              Share your primary symptoms or checkup request so your physician can prepare.
            </p>
            <FormInput
              label="Symptoms / Visit Reason"
              name="reason"
              type="textarea"
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Persistent mild dizziness in the morning and blood pressure follow-up..."
              required
            />
          </div>
        )}

        {step === 4 && selectedDoctor && (
          <div>
            <h5 className="fw-bold font-heading mb-1">Step 4: Review & Confirm</h5>
            <p className="text-muted small mb-4">
              Verify your appointment details before submitting your booking request.
            </p>

            <div className="p-4 rounded-3 bg-light border">
              <div className="row g-3 small">
                <div className="col-sm-6">
                  <div className="text-muted">Patient</div>
                  <div className="fw-bold">{user?.fullName}</div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted">Doctor & Department</div>
                  <div className="fw-bold">
                    {selectedDoctor.fullName} ({selectedDoctor.department})
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted">Date & Time</div>
                  <div className="fw-bold tabular-nums">
                    {formatDate(date)} at {timeSlot}
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted">Consultation Fee</div>
                  <div className="fw-bold text-success">
                    {formatCurrency(selectedDoctor.consultationFee)}
                  </div>
                </div>
                <div className="col-12">
                  <div className="text-muted">Visit Reason</div>
                  <div className="fw-medium">{reason}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
          <button
            type="button"
            className="btn btn-cp-outline px-3"
            onClick={() => {
              setStepError('');
              setStep((s) => Math.max(1, s - 1));
            }}
            disabled={step === 1 || busy}
          >
            <i className="bi bi-arrow-left me-1" />
            Previous
          </button>

          {step < 4 ? (
            <button type="button" className="btn btn-cp-primary px-4" onClick={goNext}>
              Continue
              <i className="bi bi-arrow-right ms-1" />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-cp-secondary px-4"
              onClick={handleConfirmBooking}
              disabled={busy}
            >
              {busy ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Confirming...
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle me-2" />
                  Confirm Appointment
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BookAppointment;
