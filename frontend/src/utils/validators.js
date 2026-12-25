export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

export const isValidPhone = (phone) =>
  /^[+]?[\d\s()-]{7,20}$/.test(String(phone || '').trim());

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!String(password || '').trim()) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
};

export const validateRegistrationForm = (values) => {
  const errors = {};
  if (!String(values.fullName || '').trim()) errors.fullName = 'Full name is required.';
  if (!String(values.email || '').trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password || values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!String(values.phone || '').trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (!values.dob) errors.dob = 'Date of birth is required.';
  if (!values.gender) errors.gender = 'Please select a gender.';
  if (!String(values.address || '').trim()) errors.address = 'Address is required.';
  return errors;
};

export const validateDoctorForm = (values) => {
  const errors = {};
  if (!String(values.fullName || '').trim()) errors.fullName = 'Doctor name is required.';
  if (!isValidEmail(values.email)) errors.email = 'Valid email is required.';
  if (!isValidPhone(values.phone)) errors.phone = 'Valid phone number is required.';
  if (!String(values.department || '').trim()) errors.department = 'Department is required.';
  if (!String(values.specialization || '').trim()) errors.specialization = 'Specialization is required.';
  if (!String(values.qualification || '').trim()) errors.qualification = 'Qualification is required.';
  if (values.experience === '' || Number(values.experience) < 0) {
    errors.experience = 'Enter valid years of experience.';
  }
  if (values.consultationFee === '' || Number(values.consultationFee) <= 0) {
    errors.consultationFee = 'Enter a valid consultation fee.';
  }
  if (!Array.isArray(values.availableDays) || values.availableDays.length === 0) {
    errors.availableDays = 'Select at least one available day.';
  }
  if (!Array.isArray(values.timeSlots) || values.timeSlots.length === 0) {
    errors.timeSlots = 'Select at least one consultation time slot.';
  }
  return errors;
};

export const validatePatientForm = (values) => {
  const errors = {};
  if (!String(values.fullName || '').trim()) errors.fullName = 'Full name is required.';
  if (!isValidEmail(values.email)) errors.email = 'Valid email is required.';
  if (!isValidPhone(values.phone)) errors.phone = 'Valid phone number is required.';
  if (!values.dob) errors.dob = 'Date of birth is required.';
  if (!values.gender) errors.gender = 'Gender is required.';
  if (!String(values.address || '').trim()) errors.address = 'Address is required.';
  return errors;
};
