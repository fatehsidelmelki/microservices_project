import axios from 'axios';

// الاتصال بـ API Gateway بدلاً من الخدمات مباشرة
const api = axios.create({
  baseURL: 'http://localhost:8000',  // API Gateway
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor لإضافة JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor لتجديد token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        // تجديد token عبر API Gateway
        const response = await axios.post('http://localhost:8000/api/auth/token/refresh/', {
          refresh: refreshToken,
        });
        localStorage.setItem('access_token', response.data.access);
        originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
        return api(originalRequest);
      } catch (err) {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;  
const USE_MOCK_DATA = false;  // غير إلى false
const API_URL = 'http://localhost:8000';  // API Gateway