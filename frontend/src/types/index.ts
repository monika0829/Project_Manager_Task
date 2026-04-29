export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  status: 'active' | 'completed';
  tasks_count: number;
  tasks?: Task[];
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  project: number;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  password2: string;
}

export interface ProjectForm {
  title: string;
  description: string;
  status: 'active' | 'completed';
}

export interface TaskForm {
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  due_date: string;
  project: number;
}
