import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { FolderKanban, LogOut, User, LayoutDashboard } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItem = (to: string, icon: React.ReactNode, label: string) => {
    const active = location.pathname === to || location.pathname.startsWith(to + '/');
    return (
      <Link to={to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>
        {icon}{label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-blue-50 to-indigo-200 border-r border-blue-200 flex flex-col">
        <div className="p-5 border-b border-gray-400">
          <div className="flex items-center gap-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <FolderKanban className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">ProjectFlow</span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItem('/dashboard', <LayoutDashboard className="w-4 h-4" />, 'Dashboard')}
          {navItem('/projects', <FolderKanban className="w-4 h-4" />, 'Projects')}
        </nav>
        <div className="p-4 border-t border-black-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-ghost w-full justify-start text-red-600 hover:bg-red-50">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>
      {/* Main */}
      {/* <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-8">{children}</div>
      </main> */}
      <main className="flex-1 overflow-auto bg-gradient-to-br from-blue-100 via-indigo-200 to-purple-300">
        <div className="max-w-6xl mx-auto p-8 backdrop-blur-sm">
          {children}
        </div>
      </main>
    </div>
  );
}
