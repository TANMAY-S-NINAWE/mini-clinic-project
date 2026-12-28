export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};


export const formatCurrency = (amount) => {
  const num = Number(amount || 0);

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};


export const getInitials = (name = '') => {
  const parts = String(name)
    .replace(/^Dr\.\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const calculateAge = (dob) => {
  if (!dob) return '—';
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return '—';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const getStatusMeta = (status = '') => {
  const normalized = String(status).toLowerCase();
  switch (normalized) {
    case 'completed':
      return { label: 'Completed', className: 'cp-badge-completed', icon: 'bi-check-circle-fill' };
    case 'active':
      return { label: 'Active', className: 'cp-badge-active', icon: 'bi-check-circle-fill' };
    case 'pending':
      return { label: 'Pending', className: 'cp-badge-pending', icon: 'bi-clock-fill' };
    case 'approved':
      return { label: 'Approved', className: 'cp-badge-approved', icon: 'bi-calendar-check-fill' };
    case 'cancelled':
      return { label: 'Cancelled', className: 'cp-badge-cancelled', icon: 'bi-x-circle-fill' };
    case 'rejected':
      return { label: 'Rejected', className: 'cp-badge-rejected', icon: 'bi-slash-circle-fill' };
    case 'inactive':
      return { label: 'Inactive', className: 'cp-badge-inactive', icon: 'bi-pause-circle-fill' };
    default:
      return { label: status || 'Unknown', className: 'cp-badge-pending', icon: 'bi-circle-fill' };
  }
};

export const generateAppointmentCode = (existingCount = 0) => {
  const seq = 1040 + existingCount + 1;
  return `APT-${seq}`;
};
