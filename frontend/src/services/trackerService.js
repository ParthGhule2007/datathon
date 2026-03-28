import api from './api';

export const sendDailyTracker = async (payload) => {
  const { data } = await api.post('/tracker/daily', payload);
  return data;
};
