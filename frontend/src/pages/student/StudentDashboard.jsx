import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import StudentNavbar from '../../components/StudentNavbar';
import { 
  Clock, Play, BarChart3, Target, ChevronRight, 
  LayoutGrid, Code2, Cpu, Brain, Layers, Globe, Terminal, Search, Zap
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DOMAINS = [
  { id: 'all', name: 'All Domains', icon: LayoutGrid },
  { id: 'Full Stack', name: 'Full Stack', icon: Globe },
  { id: 'Cloud Computing', name: 'Cloud Computing', icon: Layers },
  { id: 'Generative AI', name: 'Generative AI', icon: Brain },
  { id: 'Dynamic Programming', name: 'Algos & DP', icon: Zap },
  { id: 'Object Oriented Programming', name: 'OOPS', icon: Cpu },
  { id: 'C/C++', name: 'C / C++', icon: Terminal },
  { id: 'Python', name: 'Python', icon: Code2 }
];

const StudentDashboard = () => {
  const [tests, setTests] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const domainQuery = selectedDomain === 'all' ? '' : `?domain=${selectedDomain}`;
        const [testsRes, analyticsRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/student/tests${domainQuery}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          }),
          axios.get('http://localhost:5000/api/student/analytics', {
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
    fetchData();
  }, [selectedDomain]);

  const filteredTests = tests.filter(test => 
    test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (test.description && test.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Compute stats for analytics
  const topicsMap = {};
  analytics.forEach(a => {
    const topic = a.topic || 'General';
    if (!topicsMap[topic]) topicsMap[topic] = { totalScore: 0, count: 0, timeTaken: 0 };
    topicsMap[topic].totalScore += a.score;
    topicsMap[topic].count += 1;
    topicsMap[topic].timeTaken += a.time_taken_seconds;
  });

  const topicStats = Object.keys(topicsMap).map(t => ({
    topic: t,
    accuracy: Math.round(topicsMap[t].totalScore / topicsMap[t].count),
    avgTime: Math.round(topicsMap[t].timeTaken / topicsMap[t].count / 60)
  }));

  const needsPractice = topicStats.filter(t => t.accuracy < 60);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 font-sans">
      <StudentNavbar />
      
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">
        
        {/* Welcome Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white tracking-tight">Technical Hub</h1>
            <p className="text-slate-400 text-lg">Browse domains, sharpen your skills, and conquer assessments.</p>
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search assessments..." 
              className="w-full bg-[#13141A] border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        {/* Domain Browser */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <LayoutGrid size={20} className="text-indigo-500" /> Browse by Domain
          </h2>
          <div className="flex overflow-x-auto pb-4 gap-4 no-scrollbar">
            {DOMAINS.map((domain) => {
              const Icon = domain.icon;
              const isActive = selectedDomain === domain.id;
              return (
                <button 
                  key={domain.id} 
                  onClick={() => setSelectedDomain(domain.id)}
                  className={`flex-shrink-0 flex items-center gap-3 px-6 py-4 rounded-2xl border transition-all ${
                    isActive 
                      ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                      : 'bg-[#13141A] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  <Icon size={20} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
                  <span className="font-semibold whitespace-nowrap">{domain.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Live Assessments</h2>
                <span className="text-sm font-medium text-slate-500">{filteredTests.length} available</span>
              </div>

              {loading ? (
                <div className="grid gap-6 animate-pulse">
                  {[1, 2, 3].map(i => <div key={i} className="h-40 bg-[#13141A] rounded-2xl border border-slate-800"></div>)}
                </div>
              ) : (
                <div className="grid gap-6">
                  {filteredTests.length === 0 ? (
                    <div className="bg-[#13141A] rounded-2xl border border-slate-800 p-12 text-center text-slate-500">
                      No assessments found in this domain. Try another one!
                    </div>
                  ) : filteredTests.map(test => (
                    <div key={test.id} className="bg-[#13141A] rounded-2xl p-8 border border-slate-800 hover:border-indigo-500/40 transition-all group relative overflow-hidden flex flex-col sm:flex-row justify-between sm:items-center gap-6">
                      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                           <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border border-indigo-500/20">
                             {test.domain || 'General'}
                           </span>
                           <span className="bg-slate-800 text-slate-400 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border border-slate-700">
                             {test.difficulty || 'Intermediate'}
                           </span>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white group-hover:text-indigo-400 transition-colors">{test.title}</h3>
                          <p className="text-slate-500 mt-2 line-clamp-1">{test.description}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-400">
                          <span className="flex items-center gap-2 font-mono"><Clock size={16} className="text-indigo-500"/> {test.duration_minutes}m</span>
                          <span className="flex items-center gap-2"><Play size={16} className="text-emerald-500"/> {new Date(test.start_time).toLocaleDateString()}</span>
                          <span className="flex items-center gap-2 tracking-wide uppercase text-[10px] bg-slate-800/50 px-2 py-1 rounded-md">{test.questions_count || 0} Problems</span>
                        </div>
                      </div>
                      
                      {test.status === 'published' ? (
                         <Link to={`/student/test/${test.id}`} className="inline-flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-bold shadow-[0_0_25px_rgba(79,70,229,0.3)] hover:shadow-[0_0_35px_rgba(79,70,229,0.5)] transition-all transform active:scale-95 group-hover:-translate-x-2">
                           Start Test <ChevronRight size={20} />
                         </Link>
                      ) : (
                         <button disabled className="px-8 py-4 rounded-2xl font-bold bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700">Expired</button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Performance Visualization */}
            <div className="bg-[#13141A] rounded-2xl p-8 border border-slate-800 shadow-xl space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-3"><BarChart3 className="text-indigo-400"/> Accuracy Analysis</h2>
                <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                   <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500"></div> Accuracy</span>
                </div>
              </div>
              {topicStats.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topicStats} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                      <XAxis dataKey="topic" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
                      <Tooltip 
                        cursor={{fill: '#1E293B', opacity: 0.4}} 
                        contentStyle={{backgroundColor: '#0A0A0B', border: '1px solid #334155', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}
                        itemStyle={{color: '#6366f1', fontSize: '12px', fontWeight: 'bold'}}
                      />
                      <Bar dataKey="accuracy" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={45} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-slate-600 text-center py-16 border-2 border-dashed border-slate-800 rounded-2xl">
                   Join an assessment to unlock personal analytics.
                </div>
              )}
            </div>
          </div>
          
          <aside className="space-y-8">
             {/* Practice Recommendations */}
             <div className="bg-gradient-to-br from-[#13141a] to-[#0A0A0B] rounded-2xl border border-slate-800 p-8 shadow-2xl relative overflow-hidden group">
               <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all"></div>
               <h2 className="text-xl font-bold text-white mb-8 border-b border-slate-800 pb-4">Personal Feedback</h2>
               <div className="space-y-6">
                 {needsPractice.length === 0 ? (
                    <div className="flex items-center gap-3 text-emerald-400 font-medium">
                      <Target size={20} />
                      <span>Optimized performance! No critical gaps identified.</span>
                    </div>
                 ) : needsPractice.map((t, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200 font-semibold">{t.topic}</span>
                        <span className="text-red-400 text-xs font-bold">{t.accuracy}% Acc</span>
                      </div>
                      <div className="w-full bg-[#0A0A0B] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full transition-all duration-1000" style={{ width: `${t.accuracy}%` }}></div>
                      </div>
                    </div>
                 ))}
               </div>
               <button className="w-full mt-8 py-3 bg-[#13141A] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-sm font-bold transition-all">
                  Get Detailed AI Report
               </button>
             </div>

             {/* Activity Snapshot */}
             <div className="bg-[#13141A] rounded-2xl border border-slate-800 p-8 shadow-xl">
               <h2 className="text-xl font-bold text-white mb-8 border-b border-slate-800 pb-4">Snapshot</h2>
               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-1">
                   <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Assessments</p>
                   <p className="text-3xl font-black text-white">{new Set(analytics.map(a => a.test_id)).size}</p>
                 </div>
                 <div className="space-y-1 text-right">
                   <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Problems</p>
                   <p className="text-3xl font-black text-white">{analytics.length}</p>
                 </div>
                 <div className="space-y-1 col-span-2 pt-4 border-t border-slate-800/60">
                   <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">Confidence Level</p>
                   <div className="flex gap-1.5">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= 4 ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-slate-800'}`}></div>
                      ))}
                   </div>
                 </div>
               </div>
             </div>
          </aside>

        </div>
      </div>
    </div>
  );
};
export default StudentDashboard;

