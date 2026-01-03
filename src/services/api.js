import axios from 'axios';

// API Base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_URL;

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor - Add API key to headers
api.interceptors.request.use(
  (config) => {
    const apiKey = localStorage.getItem('apiKey');
    if (apiKey) {
      config.headers['X-API-Key'] = apiKey;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, config } = error.response;

      // Don't redirect on login page 401 errors
      const isLoginRequest = config?.url?.includes('/user/signIn');

      if (status === 401 && !isLoginRequest) {
        // Unauthorized - clear auth and redirect to login
        localStorage.removeItem('apiKey');
        localStorage.removeItem('userNumber');
        localStorage.removeItem('userName');
        window.location.href = '/login';
      } else if (status === 403) {
        console.error('Forbidden - Access denied');
      } else if (status === 404) {
        console.error('Not found');
      } else if (status >= 500) {
        console.error('Server error');
      }
    } else if (error.request) {
      // Request made but no response
      console.error('Network error - No response from server');
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default api;
