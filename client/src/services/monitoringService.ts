import api from '../utils/api';

export const getMonitoringSummary = (shipmentId: number) => api.get(`/monitoring/${shipmentId}/summary`).then(response => response.data);
export const getGpsTracking = (shipmentId: number) => api.get(`/monitoring/${shipmentId}/gps`).then(response => response.data);
export const getTemperatureReadings = (shipmentId: number) => api.get(`/monitoring/${shipmentId}/temperature`).then(response => response.data);
export const simulateTelemetry = (shipmentId: number) => api.post(`/monitoring/${shipmentId}/simulate`).then(response => response.data);
export const triggerAnomalyScenario = (shipmentId: number) => api.post(`/simulation/trigger-anomaly/${shipmentId}`).then(response => response.data);
