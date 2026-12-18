import apiClient from './apiClient';

export const fetchMyProfile = async () => {
  const { data } = await apiClient.get('/profile/me');
  return data;
};
