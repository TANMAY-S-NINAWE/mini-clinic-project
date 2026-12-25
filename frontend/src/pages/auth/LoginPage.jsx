import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import BrandLogo from '../../assets/BrandLogo.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import { getRoleDashboardPath, useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { validateLoginForm } from '../../utils/validators.js';

const LoginPage = () => {
  const { isAuthenticated, user, login, loginAsDemoRole } = useAuth();
  const { showToast } = useClinic();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(true);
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
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      const signedInUser = await login({ ...form, rememberMe });
      showToast({
        title: 'Welcome back',
        message: `Signed in as ${signedInUser.fullName}.`,
      });
      navigate(getRoleDashboardPath(signedInUser.role), { replace: true });
    } catch (err) {
      setApiError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to sign in. Please verify your email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setSubmitting(true);
    setApiError('');
    try {
      const demoUser = await loginAsDemoRole(role, rememberMe);
      showToast({
        title: 'Demo Session Active',
        message: `Signed in to ${role.toUpperCase()} portal as ${demoUser.fullName}.`,
        type: 'info',
      });
      navigate(getRoleDashboardPath(demoUser.role), { replace: true });
    } catch (err) {
      setApiError(err?.message || 'Unable to open demo portal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cp-auth-page d-flex align-items-center py-4 px-3">
      <div className="container" style={{ maxWidth: 1080 }}>
        <div className="cp-card overflow-hidden border-0 shadow-lg">
          <div className="row g-0">
            <div className="col-lg-5 cp-auth-hero p-4 p-lg-5 d-flex flex-column justify-content-between">
              <div className="position-relative" style={{ zIndex: 1 }}>
                <BrandLogo dark />
                <div className="mt-5">
                  <span
                    className="badge rounded-pill px-3 py-2 mb-3"
                    style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#E2E8F0' }}
                  >
                    Modern Outpatient Care Platform
                  </span>
                  <h2 className="fw-bold font-heading mb-3" style={{ lineHeight: 1.25 }}>
                    Streamlined clinical scheduling & patient care.
                  </h2>
                  <p className="text-white-50 mb-4" style={{ fontSize: '0.93rem', lineHeight: 1.6 }}>
                    Unified role-based portals for clinic administrators, physicians, and patients
                    with real-time slot management and consultation records.
                  </p>
                </div>
              </div>

              <div className="position-relative mt-4 pt-3 border-top border-white border-opacity-10" style={{ zIndex: 1 }}>
                <div className="d-flex align-items-center gap-3 text-white-50" style={{ fontSize: '0.82rem' }}>
                  <span>
                    <i className="bi bi-shield-lock me-1 text-info" />
                    Role-Based Access
                  </span>
                  <span>
                    <i className="bi bi-calendar2-check me-1 text-info" />
                    Smart Slot Guard
                  </span>
                </div>
              </div>
            </div>

            <div className="col-lg-7 p-4 p-md-5 bg-white">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h3 className="fw-bold font-heading mb-1" style={{ color: '#0F172A' }}>
                    Sign in to CarePulse
                  </h3>
                  <p className="text-muted mb-0" style={{ fontSize: '0.88rem' }}>
                    Enter your credentials to access your clinic portal
                  </p>
                </div>
              </div>

              {apiError && (
                <div className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 rounded-3 small">
                  <i className="bi bi-exclamation-octagon-fill mt-1" />
                  <span>{apiError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <FormInput
                  label="Email Address"
                  name="email"
                  type="email"
                  icon="bi-envelope"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  placeholder="name@example.com"
                  required
                />

                <FormInput
                  label="Password"
                  name="password"
                  type="password"
                  icon="bi-lock"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                  placeholder="Enter your password"
                  required
                />

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label className="form-check-label small text-secondary" htmlFor="rememberMe">
                      Remember me
                    </label>
                  </div>
                  <Link
                    to="/forgot-password"
                    className="small fw-semibold text-decoration-none"
                    style={{ color: '#2563EB' }}
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="btn btn-cp-primary w-100 py-2.5 mb-3"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-2" />
                      Sign In
                    </>
                  )}
                </button>
              </form>

              <div className="text-center small text-muted mb-4">
                New patient at CarePulse?{' '}
                <Link to="/register" className="fw-semibold text-decoration-none" style={{ color: '#2563EB' }}>
                  Create a patient account
                </Link>
              </div>

              <div className="p-3 rounded-3 border bg-light">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="fw-bold text-uppercase" style={{ fontSize: '0.72rem', color: '#475569', letterSpacing: '0.05em' }}>
                    Interactive Demo Role Preview
                  </span>
                  <span className="badge text-bg-secondary bg-opacity-75" style={{ fontSize: '0.68rem' }}>
                    No credentials exposed
                  </span>
                </div>
                <p className="text-muted mb-2" style={{ fontSize: '0.78rem' }}>
                  Preview each role dashboard directly. Production authorization is always enforced on the backend API.
                </p>
                <div className="row g-2">
                  <div className="col-sm-4">
                    <button
                      type="button"
                      className="btn btn-cp-outline btn-sm w-100 py-2"
                      onClick={() => handleDemoLogin('admin')}
                      disabled={submitting}
                    >
                      <i className="bi bi-shield-lock text-primary me-1" />
                      Admin
                    </button>
                  </div>
                  <div className="col-sm-4">
                    <button
                      type="button"
                      className="btn btn-cp-outline btn-sm w-100 py-2"
                      onClick={() => handleDemoLogin('doctor')}
                      disabled={submitting}
                    >
                      <i className="bi bi-heart-pulse text-success me-1" />
                      Doctor
                    </button>
                  </div>
                  <div className="col-sm-4">
                    <button
                      type="button"
                      className="btn btn-cp-outline btn-sm w-100 py-2"
                      onClick={() => handleDemoLogin('patient')}
                      disabled={submitting}
                    >
                      <i className="bi bi-person-check text-info me-1" />
                      Patient
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
