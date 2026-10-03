import api from '../utils/api';

export const getReports = (params?: any) => api.get('/reports', { params }).then(r => r.data);
export const generateReport = (shipmentId: number) => api.post(`/reports/generate/${shipmentId}`).then(r => r.data);
export const getReportById = (id: number) => api.get(`/reports/${id}`).then(r => r.data);
