// services/attendance.ts
import api from '../api/client';

export const checkIn = (formData: FormData) => {
  return api.post('/attendance/register/check-in', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    transformRequest: (data) => data, // evita que axios intente stringificar el FormData
  });
};

export const checkOut = (formData: FormData) => {
  return api.put('/attendance/register/check-out', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    transformRequest: (data) => data,
  });
};
// Obtener asistencias del día
export const getTodayAttendances = () => api.get('/attendance/today');

// Obtener historial de un usuario
export const getUserHistory = (userId: number, period: string = 'month') =>
  api.get(`/attendance/history/user/${userId}?period=${period}`);

// Obtener historial por departamento
export const getDepartmentHistory = (deptId: number, period: string = 'month') =>
  api.get(`/attendance/history/department/${deptId}?period=${period}`);