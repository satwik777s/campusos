import apiClient from './apiClient';

export const fetchNotifications = async () => {
  const { data } = await apiClient.get('/notifications');
  return data;
};

export const markNotificationRead = async (notificationId) => {
  const { data } = await apiClient.put(`/notifications/${notificationId}/read`);
  return data;
};

export const markAllNotificationsRead = async () => {
  const { data } = await apiClient.put('/notifications/read-all');
  return data;
};
