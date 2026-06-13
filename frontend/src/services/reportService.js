import api from './api';

export const getSummaryStats = () => api.get('/reports/stats');
export const getDailyReport = (params) => api.get('/reports/daily', { params });
export const getWeeklyReport = (params) => api.get('/reports/weekly', { params });
export const getMonthlyReport = (params) => api.get('/reports/monthly', { params });
export const getEmployeeReport = (id) => api.get(`/reports/employee/${id}`);
export const exportReport = (params) =>
  api.get('/reports/export', { params, responseType: 'blob' });
