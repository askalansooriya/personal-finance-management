import apiClient from './client';

export const reportApi = {
  monthlySummary: (month: string) =>
    apiClient.get('/reports/monthly-summary', { params: { month } }),
  categoryBreakdown: (params?: { from?: string; to?: string }) =>
    apiClient.get('/reports/category-breakdown', { params }),
  trend: () => apiClient.get('/reports/trend'),
  savingsRate: (params?: { from?: string; to?: string }) =>
    apiClient.get('/reports/savings-rate', { params }),
};
