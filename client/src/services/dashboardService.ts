import api from '../utils/api';

export const getDashboardStats = () => api.get('/dashboard/stats').then(r => r.data);
export const getDashboardCharts = () => api.get('/dashboard/charts').then(r => r.data);
