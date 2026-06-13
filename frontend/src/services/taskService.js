import api from './api';

export const getTasks = (params) => api.get('/tasks', { params });
export const getTaskById = (id) => api.get(`/tasks/${id}`);
export const createTask = (data) => api.post('/tasks', data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const getTaskUpdates = (id) => api.get(`/tasks/${id}/updates`);
export const addTaskUpdate = (id, data) => api.post(`/tasks/${id}/updates`, data);
