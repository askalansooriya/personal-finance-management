import apiClient from './client';

export const transactionApi = {
  list: (params?: Record<string, any>) => apiClient.get('/transactions', { params }),
  create: (data: Record<string, any>) => apiClient.post('/transactions', data),
  getOne: (id: string) => apiClient.get(`/transactions/${id}`),
  update: (id: string, data: Record<string, any>) => apiClient.put(`/transactions/${id}`, data),
  remove: (id: string) => apiClient.delete(`/transactions/${id}`),
  suggestCategory: (description: string) =>
    apiClient.get('/transactions/suggest-category', { params: { description } }),
};
