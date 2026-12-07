import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname || '127.0.0.1'}:5000/api` });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('portal-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('portal-token')) {
    localStorage.removeItem('portal-token');
    localStorage.removeItem('portal-user');
    window.dispatchEvent(new Event('portal:logout'));
  }
  return Promise.reject(error);
});

export const messageOf = (error) => error.response?.data?.message || 'Something went wrong. Please try again.';
export default api;
