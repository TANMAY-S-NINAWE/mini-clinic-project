import React from 'react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  onClear,
}) => (
  <div className={`position-relative ${className}`}>
    <i
      className="bi bi-search position-absolute top-50 translate-middle-y text-muted"
      style={{ left: 14, pointerEvents: 'none', fontSize: '0.9rem' }}
    />
    <input
      type="search"
      className="form-control ps-5 pe-4"
      style={{ borderRadius: 10, height: 42, fontSize: '0.9rem' }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
    />
    {value && onClear && (
      <button
        type="button"
        className="btn btn-link btn-sm text-muted position-absolute top-50 translate-middle-y p-0"
        style={{ right: 12 }}
        onClick={onClear}
        aria-label="Clear search"
      >
        <i className="bi bi-x-lg" />
      </button>
    )}
  </div>
);

export default SearchBar;
