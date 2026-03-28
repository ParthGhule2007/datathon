import api from './api';

export const sendChat = async (message) => {
  const { data } = await api.post('/chat/chat', { message });
  return data;
};

export const endChat = async () => {
  const { data } = await api.post('/chat/end-chat');
  return data;
};
