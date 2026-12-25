import React, { useState } from 'react';

const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  icon,
  options = [],
  rows = 3,
  disabled = false,
  min,
  max,
  helperText,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="mb-3">
      {label && (
        <label
          htmlFor={name}
          className="form-label fw-semibold mb-1"
          style={{ fontSize: '0.84rem', color: '#334155' }}
        >
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
      )}

      {type === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`form-select ${error ? 'is-invalid' : ''}`}
          style={{ borderRadius: 10, minHeight: 42, fontSize: '0.92rem' }}
        >
          <option value="">{placeholder || 'Select an option'}</option>
          {options.map((opt) => {
            const optVal = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={optVal} value={optVal}>
                {optLabel}
              </option>
            );
          })}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`form-control ${error ? 'is-invalid' : ''}`}
          style={{ borderRadius: 10, fontSize: '0.92rem' }}
        />
      ) : (
        <div className="position-relative">
          {icon && (
            <i
              className={`bi ${icon} position-absolute top-50 translate-middle-y text-muted`}
              style={{ left: 13, pointerEvents: 'none', fontSize: '0.95rem' }}
            />
          )}
          <input
            id={name}
            name={name}
            type={resolvedType}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            min={min}
            max={max}
            className={`form-control ${icon ? 'ps-5' : ''} ${
              isPassword ? 'pe-5' : ''
            } ${error ? 'is-invalid' : ''}`}
            style={{ borderRadius: 10, minHeight: 42, fontSize: '0.92rem' }}
          />
          {isPassword && (
            <button
              type="button"
              className="btn btn-link text-muted position-absolute top-50 translate-middle-y p-0"
              style={{ right: 12, textDecoration: 'none' }}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="text-danger mt-1" style={{ fontSize: '0.78rem' }}>
          {error}
        </div>
      )}
      {!error && helperText && (
        <div className="text-muted mt-1" style={{ fontSize: '0.76rem' }}>
          {helperText}
        </div>
      )}
    </div>
  );
};

export default FormInput;
