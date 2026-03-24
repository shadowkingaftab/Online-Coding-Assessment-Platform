import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { 
  Search, Filter, Plus, Clock, Key, ChevronRight, Activity, Calendar, LayoutGrid
} from 'lucide-react';

const AdminTests = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/admin/tests', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setTests(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, []);

  const filteredTests = tests.filter(test => 
    test.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (test.domain && test.domain.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto p-8 space-y-8 pb-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Assessment Library</h1>
            <p className="text-slate-400 mt-2">Manage, review, and create new technical evaluations.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/admin/create-test" className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)]">
              <Plus size={18} /> New Test
            </Link>
          </div>
        </div>

        {/* Toolbar (Search & Filters) */}
        <div className="flex flex-col md:flex-row gap-4 bg-[#13141A] p-4 rounded-2xl border border-slate-800/80">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search tests by title or domain..." 
              className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-red-500/50 transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 bg-[#0F0F11] border border-slate-700/60 hover:border-slate-600 px-6 py-3 rounded-xl text-slate-300 transition-colors text-sm font-medium">
             <Filter size={16} /> Filters
          </button>
        </div>

        {/* Test Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loading ? (
             <div className="col-span-full py-12 text-center text-slate-500">Loading tests...</div>
          ) : filteredTests.length === 0 ? (
             <div className="col-span-full py-12 text-center text-slate-500">No tests match your search criteria.</div>
          ) : filteredTests.map((test) => (
             <Link key={test.id} to={`/admin/test/${test.id}`} className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 hover:border-red-500/30 hover:shadow-[0_0_25px_rgba(239,68,68,0.05)] transition-all group flex flex-col justify-between h-56 relative overflow-hidden">
                {/* Status indicator line */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${test.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase border ${
                      test.status === 'published' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                      'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    }`}>
                      {test.status}
                    </span>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase border ${
                      test.difficulty === 'hard' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                      test.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 
                      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                    }`}>
                      {test.difficulty || 'medium'}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-red-400 transition-colors line-clamp-1">{test.title}</h3>
                    <p className="text-sm font-medium text-slate-500 mt-1 uppercase tracking-wide">{test.domain || 'General'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-sm text-slate-400 font-medium">
                   <div className="flex items-center gap-1.5"><Clock size={16} className="text-slate-500"/> {test.duration_minutes}m</div>
                   <div className="flex items-center gap-1.5"><LayoutGrid size={16} className="text-slate-500"/> {test.questions_count || 0} Qs</div>
                   <div className="flex items-center gap-1.5 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-4 group-hover:translate-x-0 transform duration-300">View <ChevronRight size={16}/></div>
                </div>
             </Link>
          ))}
        </div>

      </div>
    </AdminLayout>
  );
};

export default AdminTests;
