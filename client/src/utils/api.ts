import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('chillnet_token') || localStorage.getItem('coldora_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('chillnet_token');
      localStorage.removeItem('chillnet_user');
      localStorage.removeItem('coldora_token');
      localStorage.removeItem('coldora_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
