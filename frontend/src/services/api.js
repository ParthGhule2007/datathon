import axios from 'axios';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: baseUrl,
  timeout: 18000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mindbuddy_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem('mindbuddy_token');
      localStorage.removeItem('mindbuddy_user');
    }
    return Promise.reject(err);
  }
);

export default api;
