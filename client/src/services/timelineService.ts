import api from '../utils/api';

export const getTimeline = (shipmentId: number) => api.get(`/timeline/${shipmentId}`).then(r => r.data);
export const addTimelineEvent = (shipmentId: number, data: any) => api.post(`/timeline/${shipmentId}`, data).then(r => r.data);
