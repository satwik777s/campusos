import apiClient from './apiClient';

export const fetchEvents = async () => {
  const { data } = await apiClient.get('/events');
  return data.events;
};

export const createEvent = async (payload) => {
  const { data } = await apiClient.post('/events', payload);
  return data;
};

export const toggleEventRsvp = async (eventId) => {
  const { data } = await apiClient.put(`/events/${eventId}/rsvp`);
  return data;
};

export const deleteEvent = async (eventId) => {
  const { data } = await apiClient.delete(`/events/${eventId}`);
  return data;
};
