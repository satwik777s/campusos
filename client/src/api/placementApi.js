import apiClient from './apiClient';

export const fetchPlacements = async () => {
  const { data } = await apiClient.get('/placements');
  return data.placements;
};

export const createPlacement = async (payload) => {
  const { data } = await apiClient.post('/placements', payload);
  return data;
};

export const deletePlacement = async (placementId) => {
  const { data } = await apiClient.delete(`/placements/${placementId}`);
  return data;
};
