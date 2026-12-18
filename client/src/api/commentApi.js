import apiClient from './apiClient';

export const fetchComments = async (targetType, targetId) => {
  const { data } = await apiClient.get(`/comments/${targetType}/${targetId}`);
  return data.comments;
};

export const createComment = async (payload) => {
  const { data } = await apiClient.post('/comments', payload);
  return data;
};

export const deleteComment = async (commentId) => {
  const { data } = await apiClient.delete(`/comments/${commentId}`);
  return data;
};
