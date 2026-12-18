import apiClient from './apiClient';

export const fetchLostItems = async (params = {}) => {
  const { data } = await apiClient.get('/lost-found', { params });
  return data.items;
};

export const createLostItem = async (payload) => {
  const { data } = await apiClient.post('/lost-found', payload);
  return data;
};

export const toggleResolveLostItem = async (itemId) => {
  const { data } = await apiClient.put(`/lost-found/${itemId}/resolve`);
  return data;
};

export const deleteLostItem = async (itemId) => {
  const { data } = await apiClient.delete(`/lost-found/${itemId}`);
  return data;
};
