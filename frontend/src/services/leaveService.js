import api from './api';

export const getLeaves = (params) => api.get('/leaves', { params });
export const getLeaveById = (id) => api.get(`/leaves/${id}`);
export const applyLeave = (data) => api.post('/leaves', data);
export const updateLeaveStatus = (id, data) => api.put(`/leaves/${id}/status`, data);
export const updateLeave = (id, data) => api.put(`/leaves/${id}`, data);
export const deleteLeave = (id) => api.delete(`/leaves/${id}`);
