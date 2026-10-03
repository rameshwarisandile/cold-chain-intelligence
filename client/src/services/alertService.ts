import api from '../utils/api';

export const getAlerts = (params?: any) => api.get('/alerts', { params }).then(r => r.data);
export const getAlertStats = () => api.get('/alerts/stats').then(r => r.data);
export const acknowledgeAlert = (id: number) => api.patch(`/alerts/${id}/acknowledge`).then(r => r.data);
export const resolveAlert = (id: number, data: any) => api.patch(`/alerts/${id}/resolve`, data).then(r => r.data);
export const dismissAlert = (id: number) => api.patch(`/alerts/${id}/dismiss`).then(r => r.data);
export const assignAlert = (id: number, userId: number) => api.patch(`/alerts/${id}/assign`, { user_id: userId }).then(r => r.data);
