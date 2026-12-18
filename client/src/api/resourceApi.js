import apiClient from './apiClient';

export const fetchResources = async (params = {}) => {
  const { data } = await apiClient.get('/resources', { params });
  return data.resources;
};

export const createResource = async (payload) => {
  const { data } = await apiClient.post('/resources', payload);
  return data;
};

export const toggleResourceUpvote = async (resourceId) => {
  const { data } = await apiClient.put(`/resources/${resourceId}/upvote`);
  return data;
};

export const deleteResource = async (resourceId) => {
  const { data } = await apiClient.delete(`/resources/${resourceId}`);
  return data;
};
