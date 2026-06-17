import apiClient from './client';

export const notificationApi = {
  list: () => apiClient.get('/notifications'),
  markRead: (id: string) => apiClient.put(`/notifications/${id}/read`),
  markAllRead: () => apiClient.put('/notifications/read-all'),
  remove: (id: string) => apiClient.delete(`/notifications/${id}`),
};
