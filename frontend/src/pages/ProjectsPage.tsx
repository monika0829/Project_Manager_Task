import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { Project, ProjectForm } from '../types';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Plus, Search, FolderKanban, Edit2, Trash2, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const schema = yup.object({
  title: yup.string().min(2).required('Title is required'),
  description: yup.string().default(''),
  status: yup.mixed<'active' | 'completed'>().oneOf(['active', 'completed']).required(),
});

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const pageSize = 10;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProjectForm>({
    resolver: yupResolver(schema),
    defaultValues: { status: 'active', description: '' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectsApi.list({ page, search, status: statusFilter || undefined });
      setProjects(res.data.results);
      setCount(res.data.count);
    } finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); reset({ title: '', description: '', status: 'active' }); setModalOpen(true); };
  const openEdit = (p: Project) => { setEditing(p); reset({ title: p.title, description: p.description, status: p.status }); setModalOpen(true); };

  const onSubmit = async (data: ProjectForm) => {
    if (editing) {
      await projectsApi.update(editing.id, data);
    } else {
      await projectsApi.create(data);
    }
    setModalOpen(false);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await projectsApi.delete(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
    load();
  };

  const totalPages = Math.ceil(count / pageSize);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-black-800 text-sm mt-0.5">{count} Total Projects</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus className="w-4 h-4" /> New Project</button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="input pl-9" placeholder="Search projects..." />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input w-40">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
      ) : projects.length === 0 ? (
        <div className="card p-16 text-center">
          <FolderKanban className="w-14 h-14 mx-auto mb-3 text-gray-300" />
          <h3 className="font-medium text-gray-900 mb-1">No projects found</h3>
          <p className="text-sm text-gray-500 mb-4">{search ? 'Try a different search' : 'Create your first project to get started'}</p>
          {!search && <button onClick={openCreate} className="btn-primary mx-auto"><Plus className="w-4 h-4" /> New Project</button>}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div key={p.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <span className={p.status === 'active' ? 'badge-active' : 'badge-completed'}>{p.status}</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(p)} className="btn-ghost p-1.5 text-gray-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteTarget(p)} className="btn-ghost p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 truncate">{p.title}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2 min-h-[2.5rem]">{p.description || 'No description'}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">{p.tasks_count} tasks</span>
                <Link to={`/projects/${p.id}`} className="text-sm text-blue-600 hover:underline flex items-center gap-1">View <ArrowRight className="w-3.5 h-3.5" /></Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary px-3 py-1.5"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="btn-secondary px-3 py-1.5"><ChevronRight className="w-4 h-4" /></button>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Project' : 'New Project'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input {...register('title')} className={`input ${errors.title ? 'input-error' : ''}`} placeholder="Project title" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input resize-none" placeholder="What is this project about?" />
          </div>
          <div>
            <label className="label">Status</label>
            <select {...register('status')} className="input">
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will also delete all its tasks.`}
        loading={deleting}
      />
    </div>
  );
}
