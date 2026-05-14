import axios from 'axios';

const BASE = process.env.REACT_APP_BACKEND_URL;
export const API = `${BASE}/api`;

export const http = axios.create({
  baseURL: API,
  withCredentials: true,
});

// fallback: also send Authorization header from localStorage if present
http.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('session_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
