import api from './api';

export const fetchReport = async () => {
  const { data } = await api.get('/report-data');
  return data;
};

export const downloadReport = async () => {
  const response = await api.get('/report', { responseType: 'blob' });
  return response;
};
