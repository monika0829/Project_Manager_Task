import api from './axios';
import { LoginForm, RegisterForm } from '../types';

export const authApi = {
  login: (data: LoginForm) => api.post('/auth/login/', data),
  register: (data: RegisterForm) => api.post('/auth/register/', data),
  me: () => api.get('/auth/me/'),
};
