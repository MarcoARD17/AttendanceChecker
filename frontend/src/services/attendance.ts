import api from '../api/client';

export interface Attendance {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  type: 'check-in' | 'check-out';
  timestamp: string;
  date?: string;
  verified: boolean;
}

export interface AttendanceHistoryResponse {
  user: {
    id: number;
    name: string;
    email: string;
  };
  attendances: Attendance[];
  summary: {
    total: number;
    check_ins: number;
    check_outs: number;
  };
}

export interface DepartmentHistoryResponse {
  department: {
    id: number;
    name: string;
  };
  users: {
    id: number;
    name: string;
    email: string;
    attendances: Attendance[];
    summary: {
      total: number;
      check_ins: number;
      check_outs: number;
    };
  }[];
}

// services/attendance.ts

// Registrar entrada (check-in) — recibe el FormData ya armado desde la pantalla
export const checkIn = (formData: FormData) => {
  return api.post('/attendance/register/check-in', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    transformRequest: (data) => data,
  });
};

// Registrar salida (check-out) — recibe el FormData ya armado desde la pantalla
export const checkOut = (formData: FormData) => {
  return api.put('/attendance/register/check-out', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    transformRequest: (data) => data,
  });
};
// Obtener asistencias del día
export const getTodayAttendances = async () => {
  const response = await api.get('/attendance/today');
  return response;
};



// Obtener historial por área
export const getDepartmentHistory = (deptId: number, period: 'week' | 'month' | 'year' = 'month') =>
  api.get(`/attendance/history/department/${deptId}?period=${period}`);


// Obtener historial de un usuario
export const getUserHistory = (userId: number, period: string = 'month') =>
  api.get(`/attendance/history/user/${userId}?period=${period}`);

// Obtener historial por área
export const getAreaHistory = (areaId: number, period: string = 'month') =>
  api.get(`/attendance/history/area/${areaId}?period=${period}`);