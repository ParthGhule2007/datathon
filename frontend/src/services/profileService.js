import api from './api';

export const fetchProfile = async () => {
  const { data } = await api.get('/profile');
  return data;
};
