import api from './api';

// Get list of linked wards (피보호자 목록)
export const getLinkedWards = async () => {
  const response = await api.get('/link/list');
  return response.data;
};

// Get wards' medication status for today
export const getWardsMedicationsToday = async () => {
  const response = await api.get('/api/medications/wards-today');
  return response.data;
};

// Get my supporters (나를 보호하는 보호자 목록)
export const getMySupporters = async () => {
  const response = await api.get('/api/links/my-supporters');
  return response.data;
};

// Add a new ward using link code
export const addWard = async (linkCode, relation) => {
  const response = await api.post('/link/addUser', { linkCode, relation });
  return response.data;
};

// Remove a ward
export const removeWard = async (linkId) => {
  const response = await api.delete(`/link/deleteUser`, { data: { linkId } });
  return response.data;
};

// Set primary supporter
export const setPrimarySupporter = async (linkId) => {
  const response = await api.patch(`/api/links/${linkId}/primary`);
  return response.data;
};

// Get primary supporter info
export const getPrimarySupporterInfo = async () => {
  const response = await api.get('/api/links/primary-supporter');
  return response.data;
};
