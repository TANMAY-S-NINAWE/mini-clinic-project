import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import BrandLogo from '../../assets/BrandLogo.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import { getRoleDashboardPath, useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { validateRegistrationForm } from '../../utils/validators.js';

const RegisterPage = () => {
  const { isAuthenticated, user, register } = useAuth();
  const { ensurePatientInRoster, showToast } = useClinic();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    dob: '',
    gender: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateRegistrationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      const createdUser = await register(form);
      ensurePatientInRoster(createdUser);
      showToast({
        title: 'Registration Complete',
        message: `Welcome to CarePulse, ${createdUser.fullName}!`,
      });
      navigate('/patient/dashboard', { replace: true });
    } catch (err) {
      setApiError(
        err?.response?.data?.message ||
          err?.message ||
          'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cp-auth-page d-flex align-items-center py-4 px-3">
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="cp-card border-0 shadow-lg p-4 p-md-5 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
            <BrandLogo />
            <Link to="/login" className="btn btn-cp-outline btn-sm">
              <i className="bi bi-arrow-left me-1" />
              Back to Login
            </Link>
          </div>

          <h3 className="fw-bold font-heading mb-1" style={{ color: '#0F172A' }}>
            Patient Registration
          </h3>
          <p className="text-muted mb-4" style={{ fontSize: '0.88rem' }}>
            Create your CarePulse patient profile to browse specialists and book clinic visits.
          </p>

          {apiError && (
            <div className="alert alert-danger py-2 px-3 small rounded-3">
              <i className="bi bi-exclamation-circle-fill me-2" />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <FormInput
                  label="Full Name"
                  name="fullName"
                  icon="bi-person"
                  value={form.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  placeholder="Alex Morgan"
                  required
                />
              </div>
              <div className="col-md-6">
                <FormInput
                  label="Email Address"
                  name="email"
                  type="email"
                  icon="bi-envelope"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  placeholder="alex.morgan@example.com"
                  required
                />
              </div>
              <div className="col-md-6">
                <FormInput
                  label="Password"
                  name="password"
                  type="password"
                  icon="bi-lock"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                  placeholder="Minimum 6 characters"
                  required
                />
              </div>
              <div className="col-md-6">
                <FormInput
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  icon="bi-shield-check"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                  placeholder="Re-enter password"
                  required
                />
              </div>
              <div className="col-md-4">
                <FormInput
                  label="Phone Number"
                  name="phone"
                  icon="bi-telephone"
                  value={form.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  placeholder="+1 (555) 234-5678"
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
                  label="Residential Address"
                  name="address"
                  type="textarea"
                  rows={2}
                  value={form.address}
                  onChange={handleChange}
                  error={errors.address}
                  placeholder="Street, Apartment/Suite, City, State, ZIP"
                  required
                />
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3 pt-3 border-top">
              <div className="small text-muted">
                Already registered?{' '}
                <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: '#2563EB' }}>
                  Sign in here
                </Link>
              </div>
              <button type="submit" className="btn btn-cp-primary px-4 py-2" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <i className="bi bi-person-plus-fill me-2" />
                    Complete Registration
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
