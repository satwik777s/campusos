import apiClient from './apiClient';

export const fetchLeaderboard = async (params = {}) => {
  const { data } = await apiClient.get('/leaderboard', { params });
  return data;
};
