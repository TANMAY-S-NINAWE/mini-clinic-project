import React, { useState } from 'react';
import FormInput from '../../components/forms/FormInput.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { getInitials } from '../../utils/formatters.js';
import { validatePatientForm } from '../../utils/validators.js';

const PatientProfileForm = ({ patientRecord, onSave, busy }) => {
  const [form, setForm] = useState(() => ({
    fullName: patientRecord?.fullName || '',
    email: patientRecord?.email || '',
    phone: patientRecord?.phone || '',
    dob: patientRecord?.dob || '',
    gender: patientRecord?.gender || '',
    address: patientRecord?.address || '',
  }));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validatePatientForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    await onSave(form);
  };

  return (
    <div className="row g-4">
      <div className="col-lg-4">
        <div className="cp-card p-4 text-center">
          <div
            className="cp-avatar text-white mx-auto mb-3"
            style={{ width: 76, height: 76, backgroundColor: '#2563EB', fontSize: '1.4rem' }}
          >
            {getInitials(form.fullName || patientRecord?.fullName)}
          </div>
          <h5 className="fw-bold font-heading mb-1">{form.fullName || patientRecord?.fullName}</h5>
          <div className="text-muted small mb-3">{form.email}</div>
          <span className="badge rounded-pill text-bg-primary bg-opacity-10 text-primary px-3 py-2">
            Registered Patient
          </span>
        </div>
      </div>

      <div className="col-lg-8">
        <div className="cp-card p-4">
          <h5 className="fw-bold font-heading mb-3">Personal & Contact Details</h5>
          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <FormInput
                  label="Full Name"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  required
                />
              </div>
              <div className="col-md-6">
                <FormInput
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  required
                />
              </div>
              <div className="col-md-4">
                <FormInput
                  label="Phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  required
                />
              </div>
              <div className="col-md-4">
                <FormInput
                  label="Date of Birth"
                  name="dob"
                  type="date"
                  value={form.dob}
                  onChange={handleChange}
                  error={errors.dob}
                  required
                />
              </div>
              <div className="col-md-4">
                <FormInput
                  label="Gender"
                  name="gender"
                  type="select"
                  value={form.gender}
                  onChange={handleChange}
                  error={errors.gender}
                  options={['Female', 'Male', 'Other']}
                  required
                />
              </div>
              <div className="col-12">
                <FormInput
                  label="Address"
                  name="address"
                  type="textarea"
                  rows={2}
                  value={form.address}
                  onChange={handleChange}
                  error={errors.address}
                  required
                />
              </div>
            </div>
            <div className="mt-3 pt-3 border-top">
              <button type="submit" className="btn btn-cp-primary px-4" disabled={busy}>
                {busy ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const PatientProfile = () => {
  const { user, updateCurrentUser } = useAuth();
  const { patients, updatePatient, busy } = useClinic();

  const patientRecord =
    patients.find((p) => p.id === (user?.patientId || user?.id)) || user;

  const handleSave = async (form) => {
    const targetId = patientRecord?.id || user?.id;
    await updatePatient(targetId, form);
    updateCurrentUser(form);
  };

  return (
    <DashboardLayout pageTitle="My Profile">
      <PatientProfileForm
        key={patientRecord?.id || 'patient-profile'}
        patientRecord={patientRecord}
        onSave={handleSave}
        busy={busy}
      />
    </DashboardLayout>
  );
};

export default PatientProfile;
