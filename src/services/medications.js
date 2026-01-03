import api from './api';
import { sendMedicationNotification } from './notifications';

// Get medications for a specific user (for guardians viewing ward's medications)
export const getMedicationsByUserNumber = async (userNumber) => {
  const response = await api.post('/medication/list', { number: userNumber });
  return response.data;
};

// Get medications for a user
export const getMedications = async (userNumber, startDate = null, endDate = null) => {
  const params = { userNumber };
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const response = await api.get('/api/medications', { params });
  return response.data;
};

// Add new medication
export const addMedication = async (medicationData) => {
  const response = await api.post('/api/medications', medicationData);
  return response.data;
};

// Add medication to specific user (for guardians adding to wards)
export const addMedicationToUser = async (userNumber, medicationData) => {
  const response = await api.post('/api/medications', {
    ...medicationData,
    targetUserNumber: userNumber
  });

  // 약 추가 성공 후 피보호자에게 알림 전송
  try {
    await sendMedicationNotification(userNumber, medicationData.name);
  } catch (error) {
    console.error('알림 전송 실패 (약 추가는 성공):', error);
  }

  return response.data;
};

// Delete medication
export const deleteMedication = async (medicationId) => {
  const response = await api.delete(`/api/medications/${medicationId}`);
  return response.data;
};

// Check medication as taken
export const checkMedication = async (medicationId) => {
  const response = await api.post(`/api/medications/${medicationId}/check`);
  return response.data;
};

// Uncheck medication
export const uncheckMedication = async (medicationId) => {
  const response = await api.delete(`/api/medications/${medicationId}/check`);
  return response.data;
};

// Get medication history
export const getMedicationHistory = async (medicationId, startDate, endDate) => {
  const params = { startDate, endDate };
  const response = await api.get(`/api/medications/${medicationId}/history`, { params });
  return response.data;
};
