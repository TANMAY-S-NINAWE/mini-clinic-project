import React, { useState } from 'react';
import { validatePatientForm } from '../../utils/validators.js';
import Modal from '../common/Modal.jsx';
import FormInput from './FormInput.jsx';

const PatientFormBody = ({ patient, onSubmit, onClose, busy }) => {
  const [form, setForm] = useState(() => ({
    fullName: patient?.fullName || '',
    email: patient?.email || '',
    phone: patient?.phone || '',
    dob: patient?.dob || '',
    gender: patient?.gender || '',
    address: patient?.address || '',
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
    await onSubmit(patient.id, form);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormInput
        label="Full Name"
        name="fullName"
        value={form.fullName}
        onChange={handleChange}
        error={errors.fullName}
        required
      />
      <div className="row g-3">
        <div className="col-md-6">
          <FormInput
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            required
          />
        </div>
        <div className="col-md-6">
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
        <div className="col-md-6">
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
      </div>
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
      <div className="d-flex justify-content-end gap-2 mt-3 pt-3 border-top">
        <button type="button" className="btn btn-cp-outline px-3" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-cp-primary px-4" disabled={busy}>
          {busy ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

const PatientFormModal = ({ isOpen, onClose, patient, onSubmit, busy }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Edit Patient Profile"
    subtitle="Update demographic and contact information."
    size="md"
  >
    {isOpen && patient && (
      <PatientFormBody
        key={`${patient.id}-${isOpen}`}
        patient={patient}
        onSubmit={onSubmit}
        onClose={onClose}
        busy={busy}
      />
    )}
  </Modal>
);

export default PatientFormModal;
