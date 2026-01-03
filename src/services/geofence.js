import api from './api';

// Get geofence list for a specific user
export const getGeofences = async (userNumber) => {
  const response = await api.post('/geofence/list', { number: userNumber });
  return response.data;
};

// Create new geofence
export const createGeofence = async (geofenceData) => {
  const response = await api.post('/geofence/newFence', geofenceData);
  return response.data;
};

// Delete geofence
export const deleteGeofence = async (userNumber, geofenceId) => {
  const response = await api.delete('/geofence/deleteFence', {
    data: { number: userNumber, id: geofenceId }
  });
  return response.data;
};