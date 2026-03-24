import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import { Trophy, AlertTriangle, ChevronDown, ChevronUp, Code2, Shield } from 'lucide-react';
import { io } from 'socket.io-client';

const AdminTestView = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('leaderboard');
  const [leaderboard, setLeaderboard] = useState([]);
  const [summary, setSummary] = useState(null);
  const [plagiarismFlags, setPlagiarismFlags] = useState([]);
  const [submissions, setSubmissions] = useState([]); 
  const [expandedRow, setExpandedRow] = useState(null);

  useEffect(() => {
    fetchData();
    const socket = io('http://localhost:5000');
    socket.on('score_update', (data) => {
      // Assuming test_id comes through, we loosely match
      if (data.test_id === id || data.test_id === undefined) {
        setLeaderboard(prev => {
          const exists = prev.find(p => p.student_id === data.student_id || p.name === data.name);
          let newLb;
          if (exists) {
            newLb = prev.map(p => (p.student_id === data.student_id || p.name === data.name) ? data : p);
          } else {
            newLb = [...prev, data];
          }
          return newLb.sort((a,b) => b.score - a.score || a.time_taken - b.time_taken);
        });
      }
    });

    return () => socket.disconnect();
  }, [id]);

  const fetchData = async () => {
    try {
      const [lbRes, plagRes, anRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/admin/tests/${id}/leaderboard`),
        axios.get(`http://localhost:5000/api/admin/tests/${id}/plagiarism`),
        axios.get('http://localhost:5000/api/admin/analytics')
      ]);
      setLeaderboard(lbRes.data.leaderboard || []);
      setSummary(lbRes.data.summary);
      setPlagiarismFlags(plagRes.data || []);
      setSubmissions((anRes.data || [])); 
    } catch(err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-12">
      <AdminNavbar />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
        
        {/* Tabs */}
        <div className="flex border-b border-slate-700 space-x-8">
          {['leaderboard', 'submissions', 'plagiarism'].map(tab => (
            <button key={tab} 
              className={`pb-4 px-2 text-lg font-medium capitalize transition-colors ${activeTab === tab ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200 hover:border-b hover:border-slate-500'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'leaderboard' && (
          <div className="space-y-8">
            <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
               <div className="p-6 border-b border-slate-700 bg-slate-800/50 flex items-center gap-3">
                 <Trophy className="text-amber-400"/>
                 <h2 className="text-xl font-bold text-white">Live Leaderboard</h2>
               </div>
               <div className="p-0">
                 <table className="w-full text-left border-collapse">
                   <thead>
                     <tr className="bg-slate-900/50 text-slate-400 text-sm">
                       <th className="p-4 font-medium">Rank</th>
                       <th className="p-4 font-medium">Student</th>
                       <th className="p-4 font-medium">Score</th>
                       <th className="p-4 font-medium">Time Taken (s)</th>
                     </tr>
                   </thead>
                   <tbody className="relative">
                     {leaderboard.map((row, idx) => (
                       <tr key={row.name + idx} className="border-t border-slate-700/50 hover:bg-slate-700/20 transition-all transform duration-500 ease-in-out">
                         <td className="p-4 text-white font-medium">#{idx + 1}</td>
                         <td className="p-4 text-indigo-300">{row.name}</td>
                         <td className="p-4">
                            <span className="bg-indigo-500/10 text-indigo-400 py-1 px-3 rounded-full text-sm font-bold border border-indigo-500/20">{row.score}</span>
                         </td>
                         <td className="p-4 text-slate-300">{row.time_taken_seconds || row.time_taken}</td>
                       </tr>
                     ))}
                     {leaderboard.length === 0 && (
                       <tr><td colSpan="4" className="p-8 text-center text-slate-500">No submissions yet.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
            
            {summary && (
              <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 rounded-xl p-6 shadow-xl shadow-indigo-500/10">
                <h3 className="text-lg font-bold text-indigo-300 mb-4 flex items-center gap-2">✨ AI Test Summary</h3>
                <div className="text-slate-300 prose prose-invert prose-sm leading-relaxed" dangerouslySetInnerHTML={{__html: summary}}></div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-slate-900/50 text-slate-400 text-sm">
                   <th className="p-4 font-medium">Student</th>
                   <th className="p-4 font-medium">Topic</th>
                   <th className="p-4 font-medium">Cases</th>
                   <th className="p-4 font-medium">Action</th>
                 </tr>
               </thead>
               <tbody>
                 {submissions.map((sub, idx) => (
                   <React.Fragment key={idx}>
                     <tr className={`border-t border-slate-700/50 hover:bg-slate-700/20 transition-colors ${expandedRow === idx ? 'bg-slate-700/20' : ''}`}>
                       <td className="p-4 text-white">{sub.name}</td>
                       <td className="p-4 text-slate-300">{sub.topic}</td>
                       <td className="p-4 text-slate-300">{sub.passed_cases}/{sub.total_cases}</td>
                       <td className="p-4">
                         <button onClick={() => setExpandedRow(expandedRow === idx ? null : idx)} className="text-indigo-400 hover:text-indigo-300 p-2 bg-slate-900 rounded shadow border border-slate-700/50 transition-colors">
                           {expandedRow === idx ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
                         </button>
                       </td>
                     </tr>
                     {expandedRow === idx && (
                       <tr className="bg-slate-900/50 border-t border-slate-700/50 animate-fade-in">
                         <td colSpan="4" className="p-6">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-2">
                               <h4 className="text-slate-400 text-sm font-medium flex items-center gap-2"><Code2 size={16} className="text-indigo-400"/> Submitted Code</h4>
                               <pre className="p-4 rounded-lg bg-slate-950 text-emerald-400 text-xs overflow-auto border border-slate-800 font-mono shadow-inner h-64">
                                 {sub.code}
                               </pre>
                             </div>
                             <div className="space-y-2">
                               <h4 className="text-slate-400 text-sm font-medium flex items-center gap-2"><AlertTriangle size={16} className="text-purple-400"/> AI Feedback</h4>
                               <div className="p-5 rounded-lg bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border border-purple-500/20 text-sm text-slate-300 space-y-4 shadow-inner h-64 overflow-auto">
                                 {sub.ai_feedback ? (
                                   Object.entries(JSON.parse(sub.ai_feedback)).map(([k,v]) => (
                                     <div key={k} className="bg-slate-900/50 p-3 rounded border border-purple-500/10">
                                       <span className="font-semibold text-purple-300 capitalize block mb-1">{k.replace('_', ' ')}</span>
                                       <span className="text-slate-300">{v}</span>
                                     </div>
                                   ))
                                 ) : 'No feedback available.'}
                               </div>
                             </div>
                           </div>
                         </td>
                       </tr>
                     )}
                   </React.Fragment>
                 ))}
                 {submissions.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-slate-500">No submissions found.</td></tr>}
               </tbody>
             </table>
          </div>
        )}

        {activeTab === 'plagiarism' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><AlertTriangle className="text-red-400"/> Flagged Submissions</h2>
            {plagiarismFlags.length === 0 ? (
              <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 text-center text-emerald-400 font-medium">No plagiarism detected.</div>
            ) : plagiarismFlags.map(flag => (
              <div key={flag.id} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-lg transition-transform hover:-translate-y-1">
                <div className="p-4 bg-slate-900/50 border-b border-slate-700 flex justify-between items-center">
                  <div className="text-white font-medium">Similarity Metric: 
                    <span className={`ml-3 px-3 py-1 rounded-full text-sm border font-bold ${flag.similarity_score > 0.9 ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                      {(flag.similarity_score * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-slate-400 text-sm font-medium bg-slate-800 px-3 py-1 rounded-lg">{flag.student1} <span className="text-indigo-400 mx-2">vs</span> {flag.student2}</div>
                </div>
                <div className="grid grid-cols-2 divide-x divide-slate-700">
                  <div className="p-4 space-y-3 bg-slate-800/80">
                    <div className="text-indigo-300 text-sm font-medium border-b border-slate-700 pb-2">{flag.student1}'s Signature</div>
                    <pre className="p-4 bg-slate-950 text-slate-300 text-xs rounded border border-slate-800 h-64 overflow-auto shadow-inner">{flag.code1}</pre>
                  </div>
                  <div className="p-4 space-y-3 bg-slate-800/80">
                    <div className="text-indigo-300 text-sm font-medium border-b border-slate-700 pb-2">{flag.student2}'s Signature</div>
                    <pre className="p-4 bg-slate-950 text-slate-300 text-xs rounded border border-slate-800 h-64 overflow-auto shadow-inner">{flag.code2}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
export default AdminTestView;
