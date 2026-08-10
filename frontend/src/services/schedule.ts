// services/schedule.ts
import api from '../api/client';

export interface Schedule {
  id: number;
  days_of_week: string;
  start_time: string;
  end_time: string;
  created_at?: string;
  updated_at?: string;
}

export interface ScheduleInput {
  days_of_week: string;
  start_time: string; // "HH:MM:SS"
  end_time: string;   // "HH:MM:SS"
}

export const getSchedules = () => api.get('/schedules/');
export const createSchedule = (data: ScheduleInput) => api.post('/schedules/', data);
export const updateSchedule = (id: number, data: Partial<ScheduleInput>) => api.put(`/schedules/${id}`, data);
export const deleteSchedule = (id: number) => api.delete(`/schedules/${id}`);