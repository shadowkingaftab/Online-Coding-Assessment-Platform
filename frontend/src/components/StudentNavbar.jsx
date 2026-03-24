import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Laptop } from 'lucide-react';

const StudentNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700/50 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm shadow-indigo-500/5">
      <Link to="/student/dashboard" className="flex items-center gap-3 group">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg text-white group-hover:rotate-12 transition-transform shadow-[0_0_15px_rgba(99,102,241,0.4)]">
          <Laptop size={20} />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent group-hover:from-indigo-400 group-hover:to-purple-400 transition-all font-sans tracking-tight">HackArena</span>
      </Link>
      <div className="flex items-center gap-6">
        <span className="text-slate-300 text-sm hidden sm:block">Welcome, <span className="text-white font-medium">{user?.name}</span></span>
        <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium">
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default StudentNavbar;
