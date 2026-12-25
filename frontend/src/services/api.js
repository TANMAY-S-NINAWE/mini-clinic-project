import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK !== 'false';

export const TOKEN_STORAGE_KEY = 'carepulse_auth_token';
export const USER_STORAGE_KEY = 'carepulse_auth_user';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    return Promise.reject(error);
  }
);

/**
 * Centralized REST API endpoints ready for Express/Node/Django/Spring backend integration.
 */
export const authAPI = {
  register: (payload) => apiClient.post('/api/auth/register', payload),
  login: (payload) => apiClient.post('/api/auth/login', payload),
  getMe: () => apiClient.get('/api/auth/me'),
};

export const doctorsAPI = {
  getAll: (params) => apiClient.get('/api/doctors', { params }),
  create: (payload) => apiClient.post('/api/doctors', payload),
  update: (id, payload) => apiClient.put(`/api/doctors/${id}`, payload),
  remove: (id) => apiClient.delete(`/api/doctors/${id}`),
};

export const patientsAPI = {
  getAll: (params) => apiClient.get('/api/patients', { params }),
  getById: (id) => apiClient.get(`/api/patients/${id}`),
  update: (id, payload) => apiClient.put(`/api/patients/${id}`, payload),
};

export const appointmentsAPI = {
  create: (payload) => apiClient.post('/api/appointments', payload),
  getAll: (params) => apiClient.get('/api/appointments', { params }),
  getMy: (params) => apiClient.get('/api/appointments/my', { params }),
  updateStatus: (id, status, notes = '') =>
    apiClient.put(`/api/appointments/${id}/status`, { status, notes }),
  cancel: (id, reason = '') =>
    apiClient.put(`/api/appointments/${id}/cancel`, { reason }),
};

export const consultationsAPI = {
  save: (payload) => apiClient.post('/api/consultations', payload),
  getByAppointmentId: (appointmentId) =>
    apiClient.get(`/api/consultations/${appointmentId}`),
};

export const adminAPI = {
  getDashboard: () => apiClient.get('/api/admin/dashboard'),
};

export default apiClient;
