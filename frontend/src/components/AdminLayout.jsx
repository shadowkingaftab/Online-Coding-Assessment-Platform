import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, LayoutDashboard, FileText, BarChart2, Shield, Trophy, Activity as Zap, LogOut, Users
} from 'lucide-react';

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/tests', icon: FileText, label: 'Tests' },
    { path: '/admin/analytics', icon: BarChart2, label: 'Analytics' },
    { path: '/admin/anti-cheat', icon: Shield, label: 'Anti-Cheat' },
    { path: '/admin/leaderboard', icon: Trophy, label: 'Leaderboard' }
  ];

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-slate-300 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0F0F11] border-r border-slate-800/60 flex flex-col h-full shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-20">
        <div className="p-6">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <span className="text-xl font-bold bg-gradient-to-r from-red-500 to-red-300 bg-clip-text text-transparent italic">&lt;/&gt; CodeArena</span>
          </Link>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link key={item.path} to={item.path} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all group ${
                  isActive 
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]' 
                    : 'text-slate-400 hover:text-red-400 hover:bg-slate-800/50'
                }`}>
                <Icon size={18} className={isActive ? '' : 'opacity-70 group-hover:opacity-100 group-hover:text-red-400'} /> 
                {item.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col relative">
        {/* Top Header */}
        <header className="flex items-center justify-between px-8 py-5 border-b border-slate-800/60 bg-[#0F0F11]/80 sticky top-0 backdrop-blur-md z-10 w-full">
          <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
            <Zap size={16} className="text-red-500" /> Admin Panel
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-white text-sm font-medium">{user?.name || 'admin'}</span>
              <span className="text-slate-500 text-xs">{user?.role || 'admin'}</span>
            </div>
            <div className="h-10 w-10 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-500 font-bold shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'C'}
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition-colors ml-2" title="Logout">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 w-full relative z-0">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
