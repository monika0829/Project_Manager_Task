import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { tasksApi } from '../api/tasks';
import { Project, Task, TaskForm } from '../types';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Plus, ArrowLeft, Edit2, Trash2, Calendar, Filter } from 'lucide-react';

const taskSchema = yup.object({
  title: yup.string().min(2).required('Title is required'),
  description: yup.string().default(''),
  status: yup.mixed<'todo' | 'in-progress' | 'done'>().oneOf(['todo', 'in-progress', 'done']).required(),
  due_date: yup.string().default(''),
  project: yup.number().required(),
});

const statusColors: Record<string, string> = { todo: 'badge-todo', 'in-progress': 'badge-in-progress', done: 'badge-done' };
const statusBorder: Record<string, string> = { todo: 'border-l-yellow-400', 'in-progress': 'border-l-blue-500', done: 'border-l-green-500' };

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [taskModal, setTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TaskForm>({
    resolver: yupResolver(taskSchema),
    defaultValues: { status: 'todo', description: '', due_date: '', project: Number(id) },
  });

  const loadProject = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectsApi.get(Number(id));
      setProject(res.data);
    } catch { navigate('/projects'); }
    finally { setLoading(false); }
  }, [id, navigate]);

  const loadTasks = useCallback(async () => {
    const res = await tasksApi.list({ project: Number(id), status: statusFilter || undefined });
    const data = (res.data as any).results || res.data as Task[];
    setTasks(Array.isArray(data) ? data : []);
  }, [id, statusFilter]);

  useEffect(() => { loadProject(); }, [loadProject]);
  useEffect(() => { loadTasks(); }, [loadTasks]);

  const openCreateTask = () => { setEditingTask(null); reset({ title: '', description: '', status: 'todo', due_date: '', project: Number(id) }); setTaskModal(true); };
  const openEditTask = (t: Task) => { setEditingTask(t); reset({ title: t.title, description: t.description, status: t.status, due_date: t.due_date || '', project: Number(id) }); setTaskModal(true); };

  const onSubmitTask = async (data: TaskForm) => {
    if (editingTask) await tasksApi.update(editingTask.id, data);
    else await tasksApi.create({ ...data, project: Number(id) });
    setTaskModal(false);
    loadTasks();
    loadProject();
  };

  const handleDeleteTask = async () => {
    if (!deleteTask) return;
    setDeleting(true);
    await tasksApi.delete(deleteTask.id);
    setDeleting(false);
    setDeleteTask(null);
    loadTasks();
    loadProject();
  };

  const grouped = { todo: tasks.filter(t => t.status === 'todo'), 'in-progress': tasks.filter(t => t.status === 'in-progress'), done: tasks.filter(t => t.status === 'done') };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;
  if (!project) return null;

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link to="/projects" className="btn-ghost p-2"><ArrowLeft className="w-5 h-5" /></Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
            <span className={project.status === 'active' ? 'badge-active' : 'badge-completed'}>{project.status}</span>
          </div>
          {project.description && <p className="text-gray-500 text-sm mt-0.5">{project.description}</p>}
        </div>
        <button onClick={openCreateTask} className="btn-primary"><Plus className="w-4 h-4" /> Add Task</button>
      </div>

      {/* Task Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {(['todo', 'in-progress', 'done'] as const).map((s) => (
          <div key={s} className="card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{grouped[s].length}</p>
            <p className="text-sm text-gray-500 capitalize">{s === 'in-progress' ? 'In Progress' : s}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-5">
        <Filter className="w-4 h-4 text-gray-400" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input w-44 text-sm">
          <option value="">All Tasks</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-gray-400 mb-3">{statusFilter ? 'No tasks with this status' : 'No tasks yet'}</p>
          {!statusFilter && <button onClick={openCreateTask} className="btn-primary mx-auto"><Plus className="w-4 h-4" /> Add first task</button>}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => {
            const overdue = t.due_date && t.due_date < today && t.status !== 'done';
            return (
              <div key={t.id} className={`card p-4 border-l-4 ${statusBorder[t.status]}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-gray-900">{t.title}</h3>
                      <span className={statusColors[t.status]}>{t.status}</span>
                    </div>
                    {t.description && <p className="text-sm text-gray-500 mb-2">{t.description}</p>}
                    {t.due_date && (
                      <div className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                        <Calendar className="w-3.5 h-3.5" />
                        {overdue ? '⚠ Overdue · ' : 'Due '}
                        {t.due_date}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => openEditTask(t)} className="btn-ghost p-1.5 text-gray-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteTask(t)} className="btn-ghost p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={taskModal} onClose={() => setTaskModal(false)} title={editingTask ? 'Edit Task' : 'New Task'}>
        <form onSubmit={handleSubmit(onSubmitTask)} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input {...register('title')} className={`input ${errors.title ? 'input-error' : ''}`} placeholder="Task title" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input resize-none" placeholder="Task details..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Status</label>
              <select {...register('status')} className="input">
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="label">Due Date</label>
              <input {...register('due_date')} type="date" className="input" />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setTaskModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTask}
        onClose={() => setDeleteTask(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Delete "${deleteTask?.title}"?`}
        loading={deleting}
      />
    </div>
  );
}
