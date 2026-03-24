import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { Plus, Trash2, CheckCircle2, FileCode, CheckSquare, Trash, CheckCircle } from 'lucide-react';

const DOMAINS = ['General', 'Full Stack', 'Cloud Computing', 'Generative AI', 'Dynamic Programming', 'Object Oriented Programming', 'C/C++', 'Python'];

const CreateTest = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [domain, setDomain] = useState('General');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAddProblem = (type) => {
    setProblems([...problems, { 
      type, title: '', description: '', topic: 'Arrays', difficulty: 'easy', 
      testCases: type === 'coding' ? [{ input: '', expected_output: '', is_hidden: false }] : [],
      options: type === 'mcq' ? ['', '', '', ''] : [],
      correct_option: ''
    }]);
  };

  const removeProblem = (idx) => {
    setProblems(problems.filter((_, i) => i !== idx));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: testData } = await axios.post('http://localhost:5000/api/admin/tests', {
        title, description, domain, start_time: startTime, duration_minutes: duration
      }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }});

      for (const p of problems) {
        await axios.post(`http://localhost:5000/api/admin/tests/${testData.id}/problems`, {
          title: p.title, description: p.description, topic: p.topic, difficulty: p.difficulty, 
          type: p.type, options: p.type === 'mcq' ? p.options : null, 
          correct_option: p.type === 'mcq' ? p.correct_option : null,
          test_cases: p.type === 'coding' ? p.testCases : null
        }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }});
      }

      await axios.put(`http://localhost:5000/api/admin/tests/${testData.id}/publish`, {}, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }});
      navigate('/admin/dashboard');
    } catch (err) {
      console.error(err);
      navigate('/admin/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto p-8 space-y-8 pb-12">
        <h1 className="text-3xl font-bold text-white tracking-tight">Create New Test</h1>
        <form onSubmit={handleSave} className="space-y-8">
          
          <div className="bg-[#13141A] p-8 rounded-2xl border border-slate-800/80 shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-6 border-b border-slate-800/80 pb-3">Test Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-slate-400 text-sm font-medium uppercase tracking-wider">Title</label>
                <input required type="text" className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all placeholder-slate-600" placeholder="e.g. Senior Frontend Assessment" value={title} onChange={e=>setTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-slate-400 text-sm font-medium uppercase tracking-wider">Domain</label>
                <select className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 transition-all" value={domain} onChange={e=>setDomain(e.target.value)}>
                   {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-slate-400 text-sm font-medium uppercase tracking-wider">Start Time</label>
                <input required type="datetime-local" className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 transition-all [color-scheme:dark]" value={startTime} onChange={e=>setStartTime(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-slate-400 text-sm font-medium uppercase tracking-wider">Duration (mins)</label>
                <input required type="number" min="1" className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 transition-all" value={duration} onChange={e=>setDuration(parseInt(e.target.value))} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-slate-400 text-sm font-medium uppercase tracking-wider">Description</label>
                <textarea required placeholder="Brief description of the skills being evaluated..." className="w-full h-24 bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 transition-all resize-none placeholder-slate-600" value={description} onChange={e=>setDescription(e.target.value)}></textarea>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center bg-[#13141A] p-4 rounded-2xl border border-slate-800/80">
              <h2 className="text-xl font-semibold text-white px-2">Problems ({problems.length})</h2>
              <div className="flex gap-3">
                <button type="button" onClick={() => handleAddProblem('coding')} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl flex items-center gap-2 hover:text-white transition-all text-sm font-medium"><FileCode size={16}/> Add Coding</button>
                <button type="button" onClick={() => handleAddProblem('mcq')} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl flex items-center gap-2 hover:text-white transition-all text-sm font-medium"><CheckSquare size={16}/> Add MCQ</button>
                <button type="button" onClick={() => handleAddProblem('short_answer')} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl flex items-center gap-2 hover:text-white transition-all text-sm font-medium"><Plus size={16}/> Add Short Answer</button>
              </div>
            </div>
            
            {problems.map((prob, idx) => (
               <div key={idx} className="bg-[#13141A] p-8 rounded-2xl border border-slate-800/80 shadow-lg space-y-6 relative group">
                 <button type="button" onClick={() => removeProblem(idx)} className="absolute top-6 right-6 text-slate-500 hover:text-red-500 transition-colors bg-slate-800/50 p-2 rounded-lg opacity-0 group-hover:opacity-100"><Trash2 size={18}/></button>
                                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center font-bold">{idx + 1}</div>
                    <h3 className="text-lg font-semibold text-white uppercase tracking-wide">
                      {prob.type === 'mcq' ? 'Multiple Choice' : prob.type === 'short_answer' ? 'Short Answer' : 'Coding Challenge'}
                    </h3>
                  </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs text-slate-500 uppercase tracking-wide">Title & Prompt</label>
                      <input required placeholder={prob.type==='mcq' ? "e.g. What is the Big O of Binary Search?" : prob.type === 'short_answer' ? "e.g. Define polymorphism in one sentence" : "e.g. Reverse a Linked List"} className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50" value={prob.title} onChange={e=>{const newP = [...problems]; newP[idx].title = e.target.value; setProblems(newP);}}/>
                    </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1">
                       <label className="text-xs text-slate-500 uppercase tracking-wide">Difficulty</label>
                       <select className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50" value={prob.difficulty} onChange={e=>{const newP = [...problems]; newP[idx].difficulty = e.target.value; setProblems(newP);}}>
                         <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                       </select>
                     </div>
                     <div className="space-y-1">
                       <label className="text-xs text-slate-500 uppercase tracking-wide">Sub-Topic</label>
                       <input required placeholder="e.g. Arrays" className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50" value={prob.topic} onChange={e=>{const newP = [...problems]; newP[idx].topic = e.target.value; setProblems(newP);}}/>
                     </div>
                   </div>
                 </div>
                                  <textarea required placeholder={prob.type === 'mcq' ? 'Provide context or code snippet for the question...' : prob.type === 'short_answer' ? 'Clarify the expected answer format...' : "Detailed problem statement and constraints..."} className="w-full h-28 bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 resize-none font-mono text-sm" value={prob.description} onChange={e=>{const newP = [...problems]; newP[idx].description = e.target.value; setProblems(newP);}}></textarea>
                  
                  {prob.type === 'short_answer' && (
                    <div className="space-y-2">
                      <label className="text-xs text-slate-500 uppercase tracking-wide">Correct Answer (Exact Match)</label>
                      <input required placeholder="Expected text response..." className="w-full bg-[#0F0F11] border border-slate-700/60 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50" value={prob.correct_option} onChange={e=>{const newP = [...problems]; newP[idx].correct_option = e.target.value; setProblems(newP);}}/>
                    </div>
                  )}
                 
                 {prob.type === 'coding' && (
                   <div className="bg-[#0F0F11] p-5 rounded-xl border border-slate-800 space-y-4">
                     <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-widest flex items-center gap-2"><FileCode size={16} className="text-slate-500"/> Test Cases</h3>
                     {prob.testCases.map((tc, tcIdx) => (
                       <div key={tcIdx} className="flex gap-4 items-center">
                          <input required placeholder="Input (e.g. 5\n1 2 3 4 5)" className="flex-1 bg-[#13141A] border-none rounded-lg p-2.5 text-slate-300 font-mono text-sm focus:ring-1 focus:ring-slate-700" value={tc.input} onChange={e=>{const newP=[...problems]; newP[idx].testCases[tcIdx].input=e.target.value; setProblems(newP);}}/>
                          <input required placeholder="Expected Output" className="flex-1 bg-[#13141A] border-none rounded-lg p-2.5 text-slate-300 font-mono text-sm focus:ring-1 focus:ring-slate-700" value={tc.expected_output} onChange={e=>{const newP=[...problems]; newP[idx].testCases[tcIdx].expected_output=e.target.value; setProblems(newP);}}/>
                          <button type="button" onClick={()=>{const newP=[...problems]; newP[idx].testCases[tcIdx].is_hidden=!tc.is_hidden; setProblems(newP);}} className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border ${tc.is_hidden ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                            {tc.is_hidden ? 'Hidden' : 'Public'}
                          </button>
                          <button type="button" onClick={()=>{const newP=[...problems]; newP[idx].testCases.splice(tcIdx, 1); setProblems(newP);}} className="text-slate-600 hover:text-red-500"><Trash size={16}/></button>
                       </div>
                     ))}
                     <button type="button" onClick={()=>{const newP = [...problems]; newP[idx].testCases.push({input:'', expected_output:'', is_hidden:false}); setProblems(newP);}} className="text-sm font-medium text-slate-400 hover:text-white flex items-center gap-1"><Plus size={16}/> Add Test Case</button>
                   </div>
                 )}

                 {prob.type === 'mcq' && (
                    <div className="bg-[#0F0F11] p-5 rounded-xl border border-slate-800 space-y-4">
                      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-widest flex items-center gap-2"><CheckSquare size={16} className="text-slate-500"/> Options</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                        {prob.options.map((opt, optIdx) => (
                           <div key={optIdx} className={`flex items-center gap-3 p-1 rounded-xl border transition-all ${prob.correct_option === opt && opt !== '' ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-800 bg-[#13141A]'}`}>
                              <button type="button" onClick={()=>{const newP=[...problems]; newP[idx].correct_option = newP[idx].options[optIdx]; setProblems(newP)}} className={`w-6 h-6 rounded-full flex items-center justify-center border ml-2 ${prob.correct_option === opt && opt !== '' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-600'}`}>
                                {prob.correct_option === opt && opt !== '' && <CheckCircle size={14}/>}
                              </button>
                              <input required placeholder={`Option ${optIdx + 1}`} className="flex-1 bg-transparent border-none text-slate-300 p-2 focus:ring-0 text-sm" value={opt} onChange={e=>{const newP=[...problems]; newP[idx].options[optIdx]=e.target.value; if(prob.correct_option === opt) newP[idx].correct_option = e.target.value; setProblems(newP);}}/>
                              {optIdx > 1 && (
                                <button type="button" onClick={()=>{const newP=[...problems]; newP[idx].options.splice(optIdx,1); if(prob.correct_option===opt) newP[idx].correct_option=''; setProblems(newP);}} className="p-2 text-slate-600 hover:text-red-500 mr-1"><Trash size={14}/></button>
                              )}
                           </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-center mt-2 px-1">
                        <button type="button" onClick={()=>{const newP = [...problems]; newP[idx].options.push(''); setProblems(newP);}} className="text-sm font-medium text-slate-400 hover:text-white flex items-center gap-1"><Plus size={16}/> Add Option</button>
                        <span className="text-xs text-slate-500 italic">* Select the circle to mark the correct answer</span>
                      </div>
                    </div>
                 )}
               </div>
            ))}
          </div>
          
          <button disabled={loading || problems.length === 0} type="submit" className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.5)] transition-all hover:-translate-y-0.5 active:translate-y-0 flex justify-center items-center gap-2 disabled:opacity-50 disabled:hover:translate-y-0">
            {loading ? 'Publishing...' : <><CheckCircle2 size={20}/> Publish Assessment</>}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
};
export default CreateTest;
