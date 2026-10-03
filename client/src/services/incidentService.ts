import api from '../utils/api';

export const getIncidents = (params?: any) => api.get('/incidents', { params }).then(r => r.data);
export const getIncidentById = (id: number) => api.get(`/incidents/${id}`).then(r => r.data);
export const createIncident = (data: any) => api.post('/incidents', data).then(r => r.data);
export const updateIncident = (id: number, data: any) => api.put(`/incidents/${id}`, data).then(r => r.data);
export const closeIncident = (id: number, notes: string) => api.patch(`/incidents/${id}/close`, { notes }).then(r => r.data);
export const addDamageRecord = (id: number, data: any) => api.post(`/incidents/${id}/damage`, data).then(r => r.data);
export const getDamageRecord = (id: number) => api.get(`/incidents/${id}/damage`).then(r => r.data);
