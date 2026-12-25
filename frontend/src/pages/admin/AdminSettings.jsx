import React, { useState } from 'react';
import FormInput from '../../components/forms/FormInput.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { USE_MOCK_API } from '../../services/api.js';

const AdminSettings = () => {
  const { clinicSettings, updateClinicSettings } = useClinic();
  const [form, setForm] = useState(clinicSettings);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateClinicSettings(form);
  };

  return (
    <DashboardLayout pageTitle="Clinic Settings">
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="cp-card p-4">
            <h5 className="fw-bold font-heading mb-1">General Clinic Configuration</h5>
            <p className="text-muted small mb-4">
              Manage public clinic contact details, consultation slot duration, and scheduling rules.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <FormInput
                    label="Clinic Name"
                    name="clinicName"
                    value={form.clinicName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    label="Support Email"
                    name="clinicEmail"
                    type="email"
                    value={form.clinicEmail}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    label="Clinic Phone"
                    name="clinicPhone"
                    value={form.clinicPhone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    label="Default Slot Duration (Minutes)"
                    name="slotDurationMinutes"
                    type="select"
                    value={String(form.slotDurationMinutes)}
                    onChange={handleChange}
                    options={['15', '20', '30', '45']}
                  />
                </div>
                <div className="col-12">
                  <FormInput
                    label="Working Hours"
                    name="workingHours"
                    value={form.workingHours}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <FormInput
                    label="Clinic Address"
                    name="address"
                    type="textarea"
                    rows={2}
                    value={form.address}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="border-top pt-3 mt-2 mb-4">
                <div className="form-check form-switch mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="emailNotifications"
                    name="emailNotifications"
                    checked={Boolean(form.emailNotifications)}
                    onChange={handleChange}
                  />
                  <label className="form-check-label small fw-medium" htmlFor="emailNotifications">
                    Send automated appointment status notifications
                  </label>
                </div>
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="autoApproveReturningPatients"
                    name="autoApproveReturningPatients"
                    checked={Boolean(form.autoApproveReturningPatients)}
                    onChange={handleChange}
                  />
                  <label className="form-check-label small fw-medium" htmlFor="autoApproveReturningPatients">
                    Auto-approve returning patient requests when slot is open
                  </label>
                </div>
              </div>

              <button type="submit" className="btn btn-cp-primary px-4">
                <i className="bi bi-check2-circle me-2" />
                Save Preferences
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="cp-card p-4">
            <h6 className="fw-bold font-heading mb-3">Backend API Integration</h6>
            <div className="p-3 rounded-3 bg-light mb-3 small">
              <div className="text-muted mb-1">Execution Mode</div>
              <div className="fw-bold">
                {USE_MOCK_API ? 'Interactive Mock Store (Frontend Demo)' : 'Live REST API Connected'}
              </div>
            </div>
            <div className="p-3 rounded-3 bg-light mb-3 small">
              <div className="text-muted mb-1">Configured Base URL</div>
              <code className="text-primary">
                {import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}
              </code>
            </div>
            <p className="text-muted small mb-0">
              Set <code>VITE_USE_MOCK=false</code> and <code>VITE_API_BASE_URL</code> in your{' '}
              <code>.env</code> file to switch all Axios services to your live backend server.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminSettings;
