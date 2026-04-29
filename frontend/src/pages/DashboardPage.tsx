import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { tasksApi } from '../api/tasks';
import { Project, Task } from '../types';
import { useAuthStore } from '../store/authStore';
import { FolderKanban, CheckSquare, Clock, TrendingUp, ArrowRight } from 'lucide-react';

interface Stats { total: number; active: number; completed: number; totalTasks: number; doneTasks: number; overdue: number; }

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, completed: 0, totalTasks: 0, doneTasks: 0, overdue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, tRes] = await Promise.all([
          projectsApi.list({ page: 1 }),
          tasksApi.list(),
        ]);
        const projs = pRes.data.results || [];
        const taskData = (tRes.data as any).results || tRes.data as Task[];
        setProjects(projs.slice(0, 4));
        const today = new Date().toISOString().split('T')[0];
        const overdue = taskData.filter((t: Task) => t.due_date && t.due_date < today && t.status !== 'done').length;
        setStats({
          total: pRes.data.count,
          active: projs.filter((p: Project) => p.status === 'active').length,
          completed: projs.filter((p: Project) => p.status === 'completed').length,
          totalTasks: taskData.length,
          doneTasks: taskData.filter((t: Task) => t.status === 'done').length,
          overdue,
        });
        setTasks(taskData.filter((t: Task) => t.status !== 'done').slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  const statCards = [
    { label: 'Total Projects', value: stats.total, icon: <FolderKanban className="w-6 h-6 text-blue-600" />, bg: 'bg-blue-50' },
    { label: 'Active Projects', value: stats.active, icon: <TrendingUp className="w-6 h-6 text-green-600" />, bg: 'bg-green-50' },
    { label: 'Tasks Completed', value: `${stats.doneTasks}/${stats.totalTasks}`, icon: <CheckSquare className="w-6 h-6 text-purple-600" />, bg: 'bg-purple-50' },
    { label: 'Overdue Tasks', value: stats.overdue, icon: <Clock className="w-6 h-6 text-red-600" />, bg: 'bg-red-50' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Good morning, {user?.name?.split(' ')[0]}! </h1>
        <p className="text-black-800 mt-1">Here's what's happening with your projects.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-12 h-12 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>{s.icon}</div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Projects</h2>
            <Link to="/projects" className="text-sm text-blue-600 hover:underline flex items-center gap-1">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          {projects.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FolderKanban className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No projects yet. <Link to="/projects" className="text-blue-600 hover:underline">Create one</Link></p>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <Link to={`/projects/${p.id}`} key={p.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{p.title}</p>
                    <p className="text-xs text-gray-500">{p.tasks_count} tasks</p>
                  </div>
                  <span className={p.status === 'active' ? 'badge-active' : 'badge-completed'}>{p.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Pending Tasks</h2>
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CheckSquare className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No pending tasks!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((t) => {
                const isOverdue = t.due_date && t.due_date < new Date().toISOString().split('T')[0];
                return (
                  <div key={t.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${t.status === 'in-progress' ? 'bg-blue-500' : 'bg-yellow-400'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{t.title}</p>
                      {t.due_date && <p className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>{isOverdue ? '⚠ ' : ''}Due {t.due_date}</p>}
                    </div>
                    <span className={t.status === 'in-progress' ? 'badge-in-progress' : 'badge-todo'}>{t.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
