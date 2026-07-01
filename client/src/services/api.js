import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('doctor');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);
export const getCurrentDoctor = () => api.get('/auth/me');

// Doctor API
export const getDoctorDashboard = () => api.get('/doctors/dashboard');
export const updateDoctorProfile = (profileData) => api.put('/doctors/profile', profileData);

// Patient API
export const getPatients = (params) => api.get('/patients', { params });
export const getPatient = (id) => api.get(`/patients/${id}`);
export const addPatient = (patientData) => api.post('/patients', patientData);
export const updatePatientStatus = (id, status) => api.put(`/patients/${id}/status`, status);
export const completePatientVisit = (id, visitData) => api.post(`/patients/${id}/complete`, visitData);

// Queue API
export const getQueue = () => api.get('/queue');
export const movePatientInQueue = (id, direction) => api.put(`/queue/${id}/move`, { direction });
export const acceptPatient = (id) => api.put(`/queue/${id}/accept`);

// Stats API
export const getDailyStats = (date) => api.get('/stats/daily', { params: { date } });
export const getAnalytics = (params) => api.get('/stats/analytics', { params });

export default api;