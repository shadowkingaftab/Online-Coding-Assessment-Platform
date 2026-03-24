import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { Target, Clock, Zap, CheckCircle2, AlertCircle } from 'lucide-react';

const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6'];

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/admin/analytics', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setAnalytics(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <AdminLayout><div className="flex items-center justify-center p-20 text-red-500">Loading...</div></AdminLayout>;

  // Score Distribution Data (0-20, 21-40, 41-60, 61-80, 81-100)
  const scoreBins = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
  let passedCount = 0;
  let avgScoreSum = 0;
  let avgTimeSum = 0;

  analytics.forEach(a => {
    const s = a.score || 0;
    if (s <= 20) scoreBins['0-20']++;
    else if (s <= 40) scoreBins['21-40']++;
    else if (s <= 60) scoreBins['41-60']++;
    else if (s <= 80) scoreBins['61-80']++;
    else scoreBins['81-100']++;

    if (s >= 50) passedCount++;
    avgScoreSum += s;
    avgTimeSum += a.time_taken_seconds || 0;
  });

  const scoreData = Object.keys(scoreBins).map(key => ({ name: key, count: scoreBins[key] }));
  const passData = [
    { name: 'Passed (≥50%)', value: passedCount },
    { name: 'Failed (<50%)', value: analytics.length - passedCount }
  ];

  const avgScore = analytics.length ? Math.round(avgScoreSum / analytics.length) : 0;
  const avgTime = analytics.length ? Math.round(avgTimeSum / analytics.length / 60) : 0; // in mins

  // Time trend (Score vs Time Taken mapping)
  const timeTrendData = analytics.slice(0, 30).map((a, idx) => ({
    name: `Sub ${idx + 1}`,
    score: a.score,
    time: Math.round((a.time_taken_seconds || 0) / 60)
  }));

  // Language Breakdown
  const languageData = analytics.reduce((acc, curr) => {
    const lang = curr.language || 'mcq';
    const found = acc.find(a => a.name === lang);
    if (found) found.value++;
    else acc.push({ name: lang, value: 1 });
    return acc;
  }, []);

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto p-8 space-y-8 pb-12">
        
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Analytics Overview</h1>
          <p className="text-slate-400 mt-2">Deep dive into candidate performance and global metrics.</p>
        </div>

        {/* Global KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 flex items-center gap-4">
             <div className="p-3 bg-red-500/10 text-red-500 rounded-xl"><Target size={24}/></div>
             <div>
               <div className="text-sm text-slate-400 font-medium">Average Score</div>
               <div className="text-2xl font-bold text-white">{avgScore}%</div>
             </div>
          </div>
          <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 flex items-center gap-4">
             <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl"><CheckCircle2 size={24}/></div>
             <div>
               <div className="text-sm text-slate-400 font-medium">Pass Rate</div>
               <div className="text-2xl font-bold text-white">{analytics.length ? Math.round((passedCount/analytics.length)*100) : 0}%</div>
             </div>
          </div>
          <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 flex items-center gap-4">
             <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl"><Clock size={24}/></div>
             <div>
               <div className="text-sm text-slate-400 font-medium">Avg. Completion Time</div>
               <div className="text-2xl font-bold text-white">{avgTime} mins</div>
             </div>
          </div>
          <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80 flex items-center gap-4">
             <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl"><Zap size={24}/></div>
             <div>
               <div className="text-sm text-slate-400 font-medium">Total Evaluations</div>
               <div className="text-2xl font-bold text-white">{analytics.length}</div>
             </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-2 bg-[#13141A] rounded-2xl p-6 border border-slate-800/80">
            <h3 className="text-lg font-semibold text-white mb-6">Score Distribution</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#1E293B' }} contentStyle={{ backgroundColor: '#0F0F11', borderColor: '#334155', color: '#fff' }} />
                  <Bar dataKey="count" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80">
             <h3 className="text-lg font-semibold text-white mb-6">Pass vs Fail Ratio</h3>
             <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={passData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={5} dataKey="value">
                    {passData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F0F11', borderColor: '#334155', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
             </div>
          </div>

        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80">
            <h3 className="text-lg font-semibold text-white mb-6">Performance & Time Trend (Last 30)</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F0F11', borderColor: '#334155', color: '#fff' }} />
                  <Legend verticalAlign="top" height={36} />
                  <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={3} activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="time" stroke="#EF4444" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#13141A] rounded-2xl p-6 border border-slate-800/80">
             <h3 className="text-lg font-semibold text-white mb-6">Language / Environment Preference</h3>
             <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={languageData} cx="50%" cy="50%" innerRadius={0} outerRadius={90} label dataKey="value">
                    {languageData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F0F11', borderColor: '#334155', color: '#fff' }} itemStyle={{textTransform:'capitalize'}} />
                </PieChart>
              </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* Detailed Results Table */}
        <div className="bg-[#13141A] rounded-2xl border border-slate-800/80 overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-800/60 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Student Performance Metrics</h3>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Live Data</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0A0A0B]/50 border-b border-slate-800/60">
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Student ID</th>
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Assessment</th>
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Topic (AI Conf)</th>
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Score</th>
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Efficiency (Mins)</th>
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Environment</th>
                   <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {analytics.map((sub, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-4">
                       <span className="text-sm font-mono text-slate-400">#STU-{sub.student_id ? String(sub.student_id).padStart(4, '0') : '0000'}</span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="text-sm font-bold text-white group-hover:text-red-400 transition-colors">{sub.title}</div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                         <span className="text-xs font-semibold text-slate-300">{sub.topic}</span>
                         <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-bold uppercase">{sub.topic_confirmed}</span>
                       </div>
                    </td>
                    <td className="px-6 py-4 font-mono">
                       <span className={`text-base font-black ${sub.score >= 50 ? 'text-emerald-400' : 'text-red-400'}`}>{sub.score}%</span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="text-sm font-bold text-slate-300">{(sub.time_taken_seconds / 60).toFixed(1)}m</div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-[10px] uppercase font-black tracking-tighter bg-slate-800 px-2 py-1 rounded text-slate-400">{sub.language || 'MCQ'}</span>
                    </td>
                    <td className="px-6 py-4">
                       {sub.plagiarism_score !== null && (
                         <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
                           sub.plagiarism_score > 50 ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                         }`}>
                           {sub.plagiarism_score > 50 ? 'High Risk' : 'Clear'}
                         </span>
                       )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
};
export default AdminAnalytics;
