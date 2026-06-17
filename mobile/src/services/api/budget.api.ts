import apiClient from './client';

export const budgetApi = {
  list: () => apiClient.get('/budgets'),
  create: (data: Record<string, any>) => apiClient.post('/budgets', data),
  getOne: (id: string) => apiClient.get(`/budgets/${id}`),
  update: (id: string, data: Record<string, any>) => apiClient.put(`/budgets/${id}`, data),
  remove: (id: string) => apiClient.delete(`/budgets/${id}`),
  summary: () => apiClient.get('/budgets/summary'),
};
