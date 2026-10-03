import api from '../utils/api';

export const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
};

export const getProfile = async () => {
  const { data } = await api.get('/auth/profile');
  return data;
};

export const updateProfile = async (payload: { full_name: string; phone?: string }) => {
  const { data } = await api.put('/auth/profile', payload);
  return data;
};

export const register = async (userData: any) => {
  const { data } = await api.post('/auth/register', userData);
  return data;
};

export const getRoles = async () => {
  const { data } = await api.get('/auth/roles');
  return data;
};
