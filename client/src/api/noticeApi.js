import apiClient from './apiClient';

export const fetchNotices = async () => {
  const { data } = await apiClient.get('/notices');
  return data.notices;
};

export const createNotice = async (payload) => {
  const { data } = await apiClient.post('/notices', payload);
  return data;
};

export const deleteNotice = async (noticeId) => {
  const { data } = await apiClient.delete(`/notices/${noticeId}`);
  return data;
};
