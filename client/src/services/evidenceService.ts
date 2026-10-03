import api from '../utils/api';

export const getEvidence = (params?: any) => api.get('/evidence', { params }).then(r => r.data);
export const getEvidenceChain = (shipmentId: number) => api.get(`/evidence/chain/${shipmentId}`).then(r => r.data);
export const createEvidence = (data: any) => api.post('/evidence', data).then(r => r.data);
export const verifyEvidence = (id: number) => api.patch(`/evidence/${id}/verify`).then(r => r.data);
