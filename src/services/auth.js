import api from './api';

// Login
export const login = async (number, password) => {
  const response = await api.post('/user/signIn', { number, password });
  return response.data;
};

// Logout (client-side only)
export const logout = () => {
  localStorage.removeItem('apiKey');
  localStorage.removeItem('userNumber');
  localStorage.removeItem('userName');
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem('apiKey');
};

// Get current user info from localStorage
export const getCurrentUser = () => {
  return {
    number: localStorage.getItem('userNumber'),
    name: localStorage.getItem('userName'),
    apiKey: localStorage.getItem('apiKey'),
  };
};
