import api from '../api/client';

export const registerUser = (formData: FormData) =>
  api.post('/users/register', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getUsers = async () => {
  const response = await api.get('/users/get-all');
  return response.data;
};

export const getUser = async (id: number) => {
  const response = await api.get(`/users/get/${id}`);
  return response.data;
};

export const updateUser = async (id: number, data: any) => {
  const response = await api.put(`/users/update/${id}`, data);
  return response.data;
};

export const deleteUser = async (id: number) => {
  const response = await api.delete(`/users/delete/${id}`);
  return response.data;
};