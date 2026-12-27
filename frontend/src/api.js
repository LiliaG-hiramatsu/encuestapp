import axios from 'axios';

// frontend y backend comparten la misma direccion
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  // la sesion vencio
  if (error.response?.status === 401 && localStorage.getItem('token')) {
    cerrarSesion();
    window.location.assign('/login');
  }
  return Promise.reject(error);
});

export const haySesion = () => Boolean(localStorage.getItem('token'));

export function cerrarSesion() {
  localStorage.removeItem('token');
}

export const mensajeDeError = (error) =>
  error.response?.data?.message || 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.';

export default api;
