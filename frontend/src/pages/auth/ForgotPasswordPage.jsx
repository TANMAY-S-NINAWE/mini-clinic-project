import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../../assets/BrandLogo.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import { isValidEmail } from '../../utils/validators.js';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid registered email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="cp-auth-page d-flex align-items-center justify-content-center py-4 px-3">
      <div className="cp-card border-0 shadow-lg p-4 p-md-5 bg-white w-100" style={{ maxWidth: 480 }}>
        <div className="mb-4">
          <BrandLogo />
        </div>

        {sent ? (
          <div className="text-center py-2">
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
              style={{ width: 58, height: 58, backgroundColor: '#DCFCE7', color: '#15803D', fontSize: '1.5rem' }}
            >
              <i className="bi bi-envelope-check-fill" />
            </div>
            <h4 className="fw-bold font-heading mb-2">Check your inbox</h4>
            <p className="text-muted small mb-4">
              If an account exists for <strong>{email}</strong>, password reset instructions have
              been queued by the clinic portal.
            </p>
            <Link to="/login" className="btn btn-cp-primary w-100">
              Return to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h4 className="fw-bold font-heading mb-1">Reset Password</h4>
            <p className="text-muted small mb-4">
              Enter the email linked to your CarePulse account to receive a reset link.
            </p>
            <form onSubmit={handleSubmit} noValidate>
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                icon="bi-envelope"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                error={error}
                placeholder="name@example.com"
                required
              />
              <button type="submit" className="btn btn-cp-primary w-100 mb-3">
                Send Reset Link
              </button>
              <div className="text-center">
                <Link to="/login" className="small fw-semibold text-decoration-none" style={{ color: '#2563EB' }}>
                  <i className="bi bi-arrow-left me-1" />
                  Back to Login
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
