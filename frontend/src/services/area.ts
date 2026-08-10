// services/area.ts
import api from '../api/client';

export interface Area {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export const getAreas = () => api.get('/areas/');
export const getArea = (id: number) => api.get(`/areas/${id}`);
export const createArea = (data: { name: string }) => api.post('/areas/', data);
export const updateArea = (id: number, data: { name: string }) => api.put(`/areas/${id}`, data);
export const deleteArea = (id: number) => api.delete(`/areas/${id}`);