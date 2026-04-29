import api from './axios';
import { TaskForm, Task } from '../types';

export const tasksApi = {
  list: (params?: { project?: number; status?: string }) =>
    api.get<{ results: Task[]; count: number } | Task[]>('/tasks/', { params }),
  get: (id: number) => api.get<Task>(`/tasks/${id}/`),
  create: (data: TaskForm) => api.post<Task>('/tasks/', data),
  update: (id: number, data: Partial<TaskForm>) => api.patch<Task>(`/tasks/${id}/`, data),
  delete: (id: number) => api.delete(`/tasks/${id}/`),
};
