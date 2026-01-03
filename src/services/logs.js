import api from './api';

// Get logs for current user
// Note: Backend currently only supports getting logs for authenticated user
// May need backend update to support getting logs for protected users
export const getLogs = async () => {
  const response = await api.get('/logs');
  return response.data;
};