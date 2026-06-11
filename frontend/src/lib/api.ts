import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('hms_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: any[] = [];
const processQueue = (error: any, token: string|null = null) => {
  failedQueue.forEach(p => error ? p.reject(error) : p.resolve(token));
  failedQueue = [];
};

api.interceptors.response.use(res => res, async (error) => {
  const original = error.config;
  if (error.response?.status === 401 && !original._retry) {
    if (isRefreshing) {
      return new Promise((resolve, reject) => failedQueue.push({ resolve, reject }))
        .then(token => { original.headers.Authorization = `Bearer ${token}`; return api(original); });
    }
    original._retry = true; isRefreshing = true;
    try {
      const refresh = localStorage.getItem('hms_refresh_token');
      if (!refresh) throw new Error('No refresh token');
      const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, { refreshToken: refresh });
      localStorage.setItem('hms_access_token', data.data.accessToken);
      localStorage.setItem('hms_refresh_token', data.data.refreshToken);
      processQueue(null, data.data.accessToken);
      original.headers.Authorization = `Bearer ${data.data.accessToken}`;
      return api(original);
    } catch (err) {
      processQueue(err, null);
      localStorage.clear();
      window.location.href = '/auth/login';
      return Promise.reject(err);
    } finally { isRefreshing = false; }
  }
  return Promise.reject(error);
});

export default api;
export const fetcher = (url: string) => api.get(url).then(r => r.data.data);
