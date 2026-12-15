import axios from 'axios';

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor de petición: adjunta el JWT guardado
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('refinansa_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta: limpia sesión si expira el token (401)
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('refinansa_token');
      localStorage.removeItem('refinansa_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);