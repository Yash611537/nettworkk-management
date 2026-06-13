import api from './api';

export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const forgotPassword = (data) => api.post('/auth/forgot-password', data);
export const changePassword = (data) => api.put('/auth/change-password', data);
