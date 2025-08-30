import axios from 'axios';

// Browser-compatible API URL detection
const API_BASE = process.env.API_URL;

let token = localStorage.getItem('hk_token');
const instance = axios.create({ baseURL: `${API_BASE}/api` });

instance.interceptors.request.use((config) => {
  const tk = token || localStorage.getItem('hk_token');
  if (tk) config.headers.Authorization = `Bearer ${tk}`;
  return config;
});

instance.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hk_token');
      localStorage.removeItem('hk_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

instance.setToken = (t) => {
  token = t;
  if (t) localStorage.setItem('hk_token', t);
  else localStorage.removeItem('hk_token');
};

export default instance;
