import api from '../utils/api';

export const getShipments = async (params: any) => {
  const { data } = await api.get('/shipments', { params });
  return data;
};

export const getShipment = async (id: string | number) => {
  const { data } = await api.get(`/shipments/${id}`);
  return data;
};

export const createShipment = async (payload: any) => {
  const { data } = await api.post('/shipments', payload);
  return data;
};

export const getShipmentLegs = async (id: string | number) => {
  const { data } = await api.get(`/shipments/${id}/legs`);
  return data;
};

export const createShipmentLeg = async (id: string | number, payload: any) => {
  const { data } = await api.post(`/shipments/${id}/legs`, payload);
  return data;
};

export const updateShipmentLeg = async (legId: string | number, payload: any) => {
  const { data } = await api.patch(`/transport-legs/${legId}`, payload);
  return data;
};
