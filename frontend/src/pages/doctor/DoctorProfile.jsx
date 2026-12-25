import React, { useState } from 'react';
import FormInput from '../../components/forms/FormInput.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { ALL_DAYS, ALL_TIME_SLOTS } from '../../data/mockData.js';
import { formatCurrency, getInitials } from '../../utils/formatters.js';

const DoctorProfileForm = ({ doctorRecord, onSave, busy }) => {
  const [form, setForm] = useState(() => ({
    fullName: doctorRecord?.fullName || '',
    phone: doctorRecord?.phone || '',
    bio: doctorRecord?.bio || '',
    availableDays: doctorRecord?.availableDays || [],
    timeSlots: doctorRecord?.timeSlots || [],
  }));

  const toggleItem = (field, val) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(val)
        ? prev[field].filter((x) => x !== val)
        : [...prev[field], val],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-md-6">
          <FormInput
            label="Display Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Phone Number"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            required
          />
        </div>
        <div className="col-12">
          <FormInput
            label="Clinical Bio"
            name="bio"
            type="textarea"
            rows={3}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          />
        </div>
        <div className="col-12">
          <label className="form-label fw-semibold small">Available Days</label>
          <div className="d-flex flex-wrap gap-2">
            {ALL_DAYS.map((day) => (
              <button
                key={day}
                type="button"
                className={`btn btn-sm ${
                  form.availableDays.includes(day) ? 'btn-cp-primary' : 'btn-cp-outline'
                }`}
                onClick={() => toggleItem('availableDays', day)}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
        <div className="col-12">
          <label className="form-label fw-semibold small">Time Slots</label>
          <div className="d-flex flex-wrap gap-2">
            {ALL_TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`btn btn-sm ${
                  form.timeSlots.includes(slot) ? 'btn-cp-secondary' : 'btn-cp-outline'
                }`}
                onClick={() => toggleItem('timeSlots', slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 pt-3 border-top">
        <button type="submit" className="btn btn-cp-primary px-4" disabled={busy}>
          {busy ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
};

const DoctorProfile = () => {
  const { user, updateCurrentUser } = useAuth();
  const { doctors, updateDoctor, busy } = useClinic();

  const doctorRecord = doctors.find(
    (d) => d.id === (user?.doctorId || user?.id) || d.email === user?.email
  );

  const handleSave = async (form) => {
    if (!doctorRecord) return;
    await updateDoctor(doctorRecord.id, form);
    updateCurrentUser({ fullName: form.fullName });
  };

  return (
    <DashboardLayout pageTitle="My Profile">
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="cp-card p-4 text-center">
            <div
              className="cp-avatar text-white mx-auto mb-3"
              style={{ width: 76, height: 76, backgroundColor: '#0F766E', fontSize: '1.5rem' }}
            >
              {getInitials(doctorRecord?.fullName || user?.fullName)}
            </div>
            <h5 className="fw-bold font-heading mb-1">
              {doctorRecord?.fullName || user?.fullName}
            </h5>
            <div className="text-primary fw-semibold small mb-1">
              {doctorRecord?.specialization}
            </div>
            <div className="text-muted small mb-3">
              {doctorRecord?.department} • {doctorRecord?.qualification}
            </div>
            <div className="p-3 rounded-3 bg-light small text-start">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Experience</span>
                <span className="fw-semibold">{doctorRecord?.experience} Years</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Consultation Fee</span>
                <span className="fw-semibold text-success">
                  {formatCurrency(doctorRecord?.consultationFee)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="cp-card p-4">
            <h5 className="fw-bold font-heading mb-3">Update Schedule & Contact Details</h5>
            <DoctorProfileForm
              key={doctorRecord?.id || 'doc-profile'}
              doctorRecord={doctorRecord}
              onSave={handleSave}
              busy={busy}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorProfile;
