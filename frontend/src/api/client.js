// frontend/src/api/client.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('subbudget_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRequest = error.config?.url?.startsWith('/auth');
    // 401 = missing token, 403 = invalid/expired token (see authMiddleware.js)
    if (!isAuthRequest && (status === 401 || status === 403)) {
      localStorage.removeItem('subbudget_token');
      localStorage.removeItem('subbudget_user');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
