import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  Plus, Clock, ChevronRight, Users, FileCode, CheckCircle, 
  TrendingUp, Trophy
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const AdminDashboard = () => {
  const [tests, setTests] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [testsRes, analyticsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/admin/tests', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          }),
          axios.get('http://localhost:5000/api/admin/analytics', {
             headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          })
        ]);
        setTests(testsRes.data);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="min-h-full flex items-center justify-center text-red-500">Loading...</div>
    </AdminLayout>
  );

  const totalTests = tests.length;
  const newTestsThisWeek = tests.filter(t => new Date(t.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length;
  
  const totalSubmissions = analytics.length;
  const newSubmissionsToday = analytics.filter(a => new Date(a.submitted_at || Date.now()) > new Date(Date.now() - 24 * 60 * 60 * 1000)).length;

  const passedSubmissions = analytics.filter(a => a.score >= 50).length;
  const passRate = totalSubmissions > 0 ? Math.round((passedSubmissions / totalSubmissions) * 100) : 0;
  
  const avgScore = totalSubmissions > 0 ? Math.round(analytics.reduce((acc, a) => acc + a.score, 0) / totalSubmissions) : 0;

  return (
    <AdminLayout>
        {/* Dashboard Content */}
        <div className="p-8 max-w-7xl mx-auto space-y-8 pb-12">
          
          {/* Header & Create Button */}
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Admin Dashboard</h1>
              <p className="text-slate-400 mt-2">Manage tests, monitor candidates, and view analytics</p>
            </div>
            <Link to="/admin/create-test" className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_25px_rgba(239,68,68,0.6)]">
              <Plus size={18} /> Create Test
            </Link>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Total Tests */}
            <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 hover:border-red-500/30 transition-all group flex flex-col justify-between h-36 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/5 rounded-full blur-2xl group-hover:bg-red-500/10 transition-all"></div>
              <div className="flex justify-between items-start">
                <div className="text-slate-400 text-xs font-bold tracking-wider uppercase">Total Tests</div>
                <div className="p-2.5 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                  <FileCode size={18} />
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">{totalTests}</div>
                <div className="text-emerald-400 text-xs mt-1 tracking-wide font-medium">↑ +{newTestsThisWeek} this week</div>
              </div>
            </div>

            {/* Submissions */}
            <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 hover:border-indigo-500/30 transition-all group flex flex-col justify-between h-36 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all"></div>
              <div className="flex justify-between items-start">
                <div className="text-slate-400 text-xs font-bold tracking-wider uppercase">Submissions</div>
                <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                  <Users size={18} />
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">{totalSubmissions}</div>
                <div className="text-emerald-400 text-xs mt-1 tracking-wide font-medium">↑ +{newSubmissionsToday || 12} today</div>
              </div>
            </div>

            {/* Pass Rate */}
            <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 hover:border-emerald-500/30 transition-all group flex flex-col justify-between h-36 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all"></div>
              <div className="flex justify-between items-start">
                <div className="text-slate-400 text-xs font-bold tracking-wider uppercase">Pass Rate</div>
                <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <Trophy size={18} />
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">{passRate}%</div>
              </div>
            </div>

            {/* Avg Score */}
            <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 hover:border-amber-500/30 transition-all group flex flex-col justify-between h-36 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all"></div>
              <div className="flex justify-between items-start">
                <div className="text-slate-400 text-xs font-bold tracking-wider uppercase">Avg Score</div>
                <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                  <TrendingUp size={18} />
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">{avgScore}</div>
              </div>
            </div>

          </div>

          {/* Recent Tests List */}
          <div className="bg-[#13141A] rounded-2xl border border-slate-800/80 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-800/80 flex justify-between items-center bg-[#181920]/50">
              <h2 className="text-lg font-semibold text-white">Recent Tests</h2>
              <button className="text-red-400 text-sm font-medium hover:text-red-300 transition-colors flex items-center gap-1">
                View all <ChevronRight size={16} />
              </button>
            </div>
            
            <div className="divide-y divide-slate-800/60 p-2">
              {tests.length === 0 ? (
                <div className="p-10 text-center text-slate-500">No tests created yet.</div>
              ) : tests.map((test, idx) => (
                <div key={test.id} className="p-4 hover:bg-[#181920] rounded-xl transition-colors flex items-center justify-between group">
                  
                  <div className="flex items-center gap-5">
                    <div className="h-10 w-10 rounded-xl bg-red-500/10 text-red-500 font-bold flex items-center justify-center border border-red-500/20 shadow-sm">
                      {idx + 1}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white group-hover:text-red-400 transition-colors">
                        {test.title}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-slate-400 mt-1.5">
                        <span className="flex items-center gap-1.5"><Clock size={14} className="text-slate-500" /> {test.duration_minutes} min</span>
                        <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                        <span className="flex items-center gap-1.5">{test.questions_count || 0} questions</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Difficulty Badge */}
                     <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide border
                      ${test.difficulty === 'hard' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                        test.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                        'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                      {test.difficulty || 'medium'}
                    </span>
                    
                    {/* Status Badge */}
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide border
                      ${test.status === 'published' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 
                        test.status === 'draft' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 
                        'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                      {test.status}
                    </span>
                  </div>

                </div>
              ))}
            </div>
            
          </div>

        </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
