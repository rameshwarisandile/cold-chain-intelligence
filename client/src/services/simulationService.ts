import api from '../utils/api';

export const runWhatIf = (data: any) => api.post('/simulation/what-if', data).then(r => r.data);
export const triggerAnomaly = (shipmentId: number) => api.post(`/simulation/trigger-anomaly/${shipmentId}`).then(r => r.data);
export const startSimulation = (shipmentId: number) => api.post(`/simulation/start/${shipmentId}`).then(r => r.data);
export const simulateTelemetry = (shipmentId: number) => api.post(`/monitoring/${shipmentId}/simulate`).then(r => r.data);
