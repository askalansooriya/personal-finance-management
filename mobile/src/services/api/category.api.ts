import apiClient from './client';

export const categoryApi = {
  list: () => apiClient.get('/categories'),
  create: (data: { name: string; icon: string; color: string; type: string }) =>
    apiClient.post('/categories', data),
  update: (id: string, data: Record<string, any>) => apiClient.put(`/categories/${id}`, data),
  remove: (id: string) => apiClient.delete(`/categories/${id}`),
};
