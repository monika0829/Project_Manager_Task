import api from './axios';
import { ProjectForm, PaginatedResponse, Project } from '../types';

export const projectsApi = {
  list: (params?: { page?: number; search?: string; status?: string }) =>
    api.get<PaginatedResponse<Project>>('/projects/', { params }),
  get: (id: number) => api.get<Project>(`/projects/${id}/`),
  create: (data: ProjectForm) => api.post<Project>('/projects/', data),
  update: (id: number, data: Partial<ProjectForm>) => api.patch<Project>(`/projects/${id}/`, data),
  delete: (id: number) => api.delete(`/projects/${id}/`),
};
