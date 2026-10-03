import api from '../utils/api';

export const getRescueActions = (shipmentId: number) => api.get(`/rescue/${shipmentId}/actions`).then(r => r.data);
export const getRecommendedActions = (shipmentId: number) => api.get(`/rescue/${shipmentId}/recommendations`).then(r => r.data);
export const startRescueMode = (shipmentId: number) => api.post(`/rescue/${shipmentId}/start`).then(r => r.data);
export const createRescueAction = (data: any) => api.post('/rescue/actions', data).then(r => r.data);
export const updateActionStatus = (id: number, status: string) => api.patch(`/rescue/actions/${id}/status`, { status }).then(r => r.data);
export const verifyAction = (id: number, data: any) => api.post(`/rescue/actions/${id}/verify`, data).then(r => r.data);
export const getAllActions = (params?: any) => api.get('/rescue/actions', { params }).then(r => r.data);
