import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('liverlens_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if trying to login
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/signup')) {
        localStorage.removeItem('liverlens_token');
        localStorage.removeItem('liverlens_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

export const predictionAPI = {
  create: (data) => api.post('/predictions', data),
  getAll: () => api.get('/predictions'),
  getById: (id) => api.get(`/predictions/${id}`),
  delete: (id) => api.delete(`/predictions/${id}`),
  downloadPDF: (id) =>
    api.get(`/predictions/${id}/pdf`, {
      responseType: 'blob',
    }),
  getModelInfo: () => api.get('/model/info'),
};

export const dashboardAPI = {
  getData: () => api.get('/dashboard'),
};

export const assistantAPI = {
  sendMessage: (message) => api.post('/assistant/chat', { message }),
  getHistory: () => api.get('/assistant/history'),
  clearHistory: () => api.delete('/assistant/history'),
};

export const profileAPI = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
};

export default api;
