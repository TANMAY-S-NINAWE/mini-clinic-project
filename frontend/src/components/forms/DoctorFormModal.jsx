import React, { useState } from 'react';
import { ALL_DAYS, ALL_TIME_SLOTS, DEPARTMENTS } from '../../data/mockData.js';
import { validateDoctorForm } from '../../utils/validators.js';
import Modal from '../common/Modal.jsx';
import FormInput from './FormInput.jsx';

const emptyDoctor = {
  fullName: '',
  email: '',
  phone: '',
  department: '',
  specialization: '',
  qualification: '',
  experience: '',
  consultationFee: '',
  availableDays: ['Mon', 'Wed', 'Fri'],
  timeSlots: ['09:00 AM', '10:00 AM', '02:00 PM'],
  status: 'Active',
  bio: '',
};

const DoctorFormBody = ({ initialDoctor, onSubmit, onClose, busy }) => {
  const [form, setForm] = useState(() =>
    initialDoctor ? { ...emptyDoctor, ...initialDoctor } : emptyDoctor
  );
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const toggleArrayValue = (field, val) => {
    setForm((prev) => {
      const exists = prev[field].includes(val);
      const next = exists
        ? prev[field].filter((item) => item !== val)
        : [...prev[field], val];
      return { ...prev, [field]: next };
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateDoctorForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    await onSubmit(form);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <FormInput
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
            placeholder="Dr. Jordan Ellis"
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
            placeholder="doctor@carepulse.clinic"
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Phone Number"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            placeholder="+1 (555) 234-5678"
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Department"
            name="department"
            type="select"
            value={form.department}
            onChange={handleChange}
            error={errors.department}
            options={DEPARTMENTS}
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Specialization"
            name="specialization"
            value={form.specialization}
            onChange={handleChange}
            error={errors.specialization}
            placeholder="e.g., Interventional Cardiology"
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Qualification"
            name="qualification"
            value={form.qualification}
            onChange={handleChange}
            error={errors.qualification}
            placeholder="e.g., MD, FACC"
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Experience (Years)"
            name="experience"
            type="number"
            min={0}
            max={60}
            value={form.experience}
            onChange={handleChange}
            error={errors.experience}
            placeholder="8"
            required
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Consultation Fee ($)"
            name="consultationFee"
            type="number"
            min={10}
            value={form.consultationFee}
            onChange={handleChange}
            error={errors.consultationFee}
            placeholder="150"
            required
          />
        </div>
        <div className="col-12">
          <FormInput
            label="Short Bio / Clinical Focus"
            name="bio"
            type="textarea"
            rows={2}
            value={form.bio}
            onChange={handleChange}
            placeholder="Brief overview of clinical focus and patient care areas"
          />
        </div>

        <div className="col-12">
          <label className="form-label fw-semibold mb-2" style={{ fontSize: '0.84rem' }}>
            Available Days <span className="text-danger">*</span>
          </label>
          <div className="d-flex flex-wrap gap-2">
            {ALL_DAYS.map((day) => {
              const selected = form.availableDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  className={`btn btn-sm ${selected ? 'btn-cp-primary' : 'btn-cp-outline'}`}
                  onClick={() => toggleArrayValue('availableDays', day)}
                >
                  {day}
                </button>
              );
            })}
          </div>
          {errors.availableDays && (
            <div className="text-danger mt-1" style={{ fontSize: '0.78rem' }}>
              {errors.availableDays}
            </div>
          )}
        </div>

        <div className="col-12">
          <label className="form-label fw-semibold mb-2" style={{ fontSize: '0.84rem' }}>
            Consultation Time Slots <span className="text-danger">*</span>
          </label>
          <div className="d-flex flex-wrap gap-2">
            {ALL_TIME_SLOTS.map((slot) => {
              const selected = form.timeSlots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  className={`btn btn-sm ${selected ? 'btn-cp-secondary' : 'btn-cp-outline'}`}
                  onClick={() => toggleArrayValue('timeSlots', slot)}
                >
                  {slot}
                </button>
              );
            })}
          </div>
          {errors.timeSlots && (
            <div className="text-danger mt-1" style={{ fontSize: '0.78rem' }}>
              {errors.timeSlots}
            </div>
          )}
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
        <button type="button" className="btn btn-cp-outline px-3" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-cp-primary px-4" disabled={busy}>
          {busy ? 'Saving...' : initialDoctor ? 'Save Changes' : 'Add Doctor'}
        </button>
      </div>
    </form>
  );
};

const DoctorFormModal = ({ isOpen, onClose, initialDoctor, onSubmit, busy }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={initialDoctor ? 'Edit Doctor Profile' : 'Add New Doctor'}
    subtitle="Configure doctor credentials, department assignment, consultation fee, and availability."
    size="lg"
  >
    {isOpen && (
      <DoctorFormBody
        key={`${initialDoctor?.id || 'new'}-${isOpen}`}
        initialDoctor={initialDoctor}
        onSubmit={onSubmit}
        onClose={onClose}
        busy={busy}
      />
    )}
  </Modal>
);

export default DoctorFormModal;
