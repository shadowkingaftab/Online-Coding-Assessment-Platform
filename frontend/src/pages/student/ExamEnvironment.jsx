import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, Clock, Play, CheckCircle2, Bot, Info, ChevronRight, Layout, HelpCircle, Shield } from 'lucide-react';

const ExamEnvironment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [test, setTest] = useState(null);
  const [problems, setProblems] = useState([]);
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [code, setCode] = useState('// Write your code here...');
  const [selectedOption, setSelectedOption] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [timeLeft, setTimeLeft] = useState(null);
  const [violations, setViolations] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  const timerRef = useRef(null);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/student/tests/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setTest(data.test);
        setProblems(data.problems);
        
        const start = new Date(data.test.start_time).getTime();
        const durationMs = data.test.duration_minutes * 60 * 1000;
        const end = start + durationMs;
        const now = Date.now();
        const remaining = Math.floor((end - now) / 1000);
        
        if (remaining <= 0) {
          navigate('/student/dashboard');
          return;
        }
        setTimeLeft(remaining);
      } catch(err) {
        console.error(err);
        navigate('/student/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id, navigate]);

  useEffect(() => {
    if (loading || !test || result) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'hidden') {
        recordViolation('tab_switch');
      }
    };

    const handlePaste = (e) => {
      if (activeProblem?.type === 'coding') {
        e.preventDefault();
        recordViolation('paste_attempt');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('paste', handlePaste);

    return () => {
      clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('paste', handlePaste);
    };
  }, [loading, test, result, activeProblemIdx]);

  const recordViolation = async (type) => {
    try {
      const { data } = await axios.post(`http://localhost:5000/api/student/tests/${id}/violations`, { type }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setViolations(data.count);
      if (data.count >= 3) {
         handleAutoSubmit();
      }
    } catch(err) { console.error(err); }
  };

  const preventEditorPaste = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
      e.preventDefault();
      recordViolation('paste_attempt');
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const activeProblem = problems[activeProblemIdx];
      const timeTaken = (test.duration_minutes * 60) - timeLeft;

      const payload = {
        code: activeProblem.type === 'mcq' ? selectedOption : code,
        language: activeProblem.type === 'coding' ? language : 'mcq',
        time_taken_seconds: timeTaken > 0 ? timeTaken : 1
      };

      const { data } = await axios.post(`http://localhost:5000/api/student/tests/${id}/problems/${activeProblem.id}/submit`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setResult(data);
    } catch(err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAutoSubmit = () => {
    if (!submitting && !result) {
      handleSubmit();
    }
  };

  const formatTime = (seconds) => {
    if (seconds == null) return '--:--';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  if (loading) return <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center text-indigo-500 font-bold">Initializing Secure Environment...</div>;
  if (!test) return <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center text-red-400 font-bold">Assessment access denied.</div>;

  const activeProblem = problems[activeProblemIdx];

  const parsedFeedback = result?.ai_feedback ? (typeof result.ai_feedback === 'string' ? JSON.parse(result.ai_feedback) : result.ai_feedback) : null;

  if (result) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] px-6 py-12 flex flex-col items-center animate-fade-in overflow-y-auto">
        <div className="max-w-4xl w-full space-y-10">
          
          <div className="bg-[#13141A] border border-slate-800 rounded-[2.5rem] p-10 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px]"></div>
            <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-emerald-500/10 mb-8 border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.15)]">
               <CheckCircle2 size={56} className="text-emerald-500" />
            </div>
            <h1 className="text-5xl font-black text-white mb-4 tracking-tighter">Assessment Processed</h1>
            <p className="text-slate-500 text-xl font-medium">Evaluation complete. Your performance metrics are ready.</p>
            
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-[#0A0A0B]/60 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-sm relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <p className="text-[10px] font-black text-slate-500 mb-2 uppercase tracking-[0.2em]">Efficiency Score</p>
                <div className={`text-6xl font-black tracking-tighter ${result.score > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {result.score}<span className="text-2xl text-slate-600 ml-1 font-bold">/100</span>
                </div>
              </div>
              <div className="bg-[#0A0A0B]/60 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-sm">
                <p className="text-[10px] font-black text-slate-500 mb-2 uppercase tracking-[0.2em]">Pace</p>
                <div className="text-6xl font-black text-white tracking-tighter">{formatTime(result.time_taken_seconds)}</div>
                <p className="text-xs text-slate-600 mt-2 font-bold uppercase tracking-wider">Elapsed Time</p>
              </div>
              <div className="bg-[#0A0A0B]/60 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-sm">
                <p className="text-[10px] font-black text-slate-500 mb-2 uppercase tracking-[0.2em]">Accuracy</p>
                <div className="text-6xl font-black text-indigo-400 tracking-tighter">
                  {result.passed_cases}<span className="text-2xl text-slate-600 ml-1 font-bold">/{result.total_cases}</span>
                </div>
                <p className="text-xs text-slate-600 mt-2 font-bold uppercase tracking-wider">Test Cases Passed</p>
              </div>
            </div>
          </div>

          {parsedFeedback && (
            <div className="bg-gradient-to-br from-[#13141A] to-[#0A0A0B] border border-indigo-500/20 rounded-[2.5rem] p-10 shadow-3xl relative overflow-hidden border-t-indigo-500/40">
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px]"></div>
              <div className="flex items-center justify-between mb-10 relative z-10">
                <h2 className="text-2xl font-bold text-white flex items-center gap-4">
                  <div className="bg-indigo-500/20 p-3 rounded-2xl text-indigo-400 shadow-xl border border-indigo-500/30">
                    <Bot size={28}/>
                  </div>
                  AI Powered Insight
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-400/60 bg-indigo-500/5 px-4 py-2 rounded-full border border-indigo-500/10 underline decoration-indigo-500/50 underline-offset-4">Topic: {parsedFeedback.topic_confirmed || activeProblem?.topic}</span>
              </div>
              {/* AI Integrity & Feedback */}
              <div className="space-y-6">
                {result.plagiarism_score !== null && (
                  <div className={`p-6 rounded-2xl border ${result.plagiarism_score > 50 ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <Shield size={18} className={result.plagiarism_score > 50 ? 'text-red-500' : 'text-emerald-500'} />
                        <span className="text-sm font-black uppercase tracking-widest text-white">AI Integrity Report</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${result.plagiarism_score > 50 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {result.plagiarism_score}% Similarity
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed italic">
                      "{result.plagiarism_report || 'Analysis complete. No significant matches found.'}"
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {parsedFeedback && Object.entries(parsedFeedback).filter(([k]) => k !== 'topic_confirmed').map(([key, val]) => (
                    <div key={key} className={`bg-[#0A0A0B]/40 rounded-[2rem] p-8 border border-slate-800/50 hover:border-indigo-500/20 transition-all ${key === 'hint' || key === 'explanation' ? 'md:col-span-2' : ''}`}>
                      <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                        {key.replace('_', ' ')}
                      </h3>
                      <p className={`text-slate-300 font-medium leading-relaxed ${key === 'hint' || key === 'explanation' ? 'text-xl' : 'text-lg'}`}>{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-center gap-4 pb-12">
            <button onClick={() => navigate('/student/dashboard')} className="group flex items-center gap-3 bg-[#13141A] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white px-10 py-5 rounded-2xl font-bold transition-all shadow-xl">
              Back to Catalog <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0A0A0B] overflow-hidden" onKeyDown={activeProblem?.type === 'coding' ? preventEditorPaste : undefined}>
      {/* Top Banner */}
      <div className="bg-[#13141A] border-b border-slate-800 px-8 py-5 flex justify-between items-center shadow-2xl relative z-20">
         <div className="flex items-center gap-6">
           <div className="flex items-center gap-3">
             <div className="bg-indigo-600/20 p-2 rounded-lg text-indigo-400 border border-indigo-500/30"><Layout size={18}/></div>
             <div className="font-bold text-white text-base tracking-tight">{test.title}</div>
           </div>
           {violations > 0 && (
             <div className="flex items-center gap-2 bg-red-500/10 text-red-500 px-4 py-2.3 rounded-xl text-xs font-black uppercase tracking-wider border border-red-500/20 animate-pulse-slow">
               <AlertTriangle size={16}/> Warning ({violations}/3)
             </div>
           )}
         </div>

         <div className="flex flex-1 justify-center gap-2.5">
           {problems.map((p, idx) => (
             <button key={p.id} onClick={() => { setActiveProblemIdx(idx); setResult(null); }} className={`w-11 h-11 rounded-xl font-bold transition-all text-sm border-2 ${activeProblemIdx === idx ? 'bg-indigo-600 text-white border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.4)] scale-110' : 'bg-[#0A0A0B] text-slate-500 border-slate-800 hover:border-slate-600 hover:text-slate-300'}`}>
               {idx + 1}
             </button>
           ))}
         </div>

         <div className="flex items-center gap-8">
           <div className={`flex items-center gap-3 font-mono font-black text-2xl ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
              <Clock className={timeLeft < 300 ? 'text-red-500' : 'text-slate-500'} size={24}/>
              {formatTime(timeLeft)}
           </div>
           
           <button onClick={handleSubmit} disabled={submitting} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-2xl font-bold transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center gap-3 shadow-[0_10px_30px_rgba(79,70,229,0.3)]">
             {submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <><Play size={18} className="fill-white"/> Finish Problem</>}
           </button>
         </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Inquiry */}
        <div className="w-2/5 overflow-y-auto bg-[#0A0A0B] border-r border-slate-800/60 p-12 relative no-scrollbar">
           <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none"></div>
           <div className="flex items-center gap-3 mb-10 relative z-10">
             <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest">{activeProblem?.topic || 'Arrays'}</span>
             <span className="bg-slate-800/40 border border-slate-700 text-slate-500 px-3.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest">{activeProblem?.difficulty || 'Medium'}</span>
           </div>
           <h1 className="text-4xl font-black text-white mb-8 tracking-tight relative z-10 leading-tight">{activeProblem?.title}</h1>
           <div className="text-slate-400 space-y-6 text-lg font-medium leading-relaxed relative z-10">
             <p className="whitespace-pre-wrap">{activeProblem?.description}</p>
           </div>
           
           {activeProblem?.type === 'coding' && (
             <div className="mt-12 p-6 bg-[#13141A] rounded-2xl border border-slate-800/80 space-y-4">
                <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-[10px] tracking-widest">
                  <Info size={14}/> Environment Specs
                </div>
                <div className="text-sm text-slate-500 font-medium leading-relaxed">
                   Standard I/O is enabled. Use language specific input methods to read test cases. Memory limit is 256MB.
                </div>
             </div>
           )}
        </div>

        {/* Right Panel: Interactive Area */}
        <div className="flex-1 flex flex-col bg-[#0d1117] relative">
          
          {activeProblem?.type === 'coding' ? (
            <>
              <div className="h-12 bg-[#0d1117] border-b border-slate-800/60 flex items-center justify-between px-6">
                <div className="flex gap-1">
                  {['python', 'javascript', 'c++', 'java'].map(lang => (
                    <button key={lang} onClick={() => setLanguage(lang)} className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${language === lang ? 'bg-slate-800 text-indigo-400' : 'text-slate-600 hover:text-slate-400'}`}>
                      {lang}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] font-bold text-slate-700 uppercase tracking-widest border border-slate-800 px-3 py-1 rounded-full">Secure Read-Only Editor</div>
              </div>
              <Editor
                height="100%"
                language={language === 'c++' ? 'cpp' : language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val)}
                onMount={(editor) => {
                  editor.onKeyDown(preventEditorPaste);
                }}
                options={{
                  minimap: { enabled: false },
                  fontSize: 15,
                  padding: { top: 32, bottom: 32 },
                  smoothScrolling: true,
                  fontFamily: "'JetBrains Mono', monospace",
                  scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 }
                }}
              />
            </>
          ) : activeProblem?.type === 'mcq' ? (
            <div className="flex-1 bg-[#0A0A0B] p-12 flex flex-col items-center justify-center overflow-y-auto no-scrollbar">
              <div className="max-w-xl w-full space-y-10">
                <div className="flex items-center gap-4 text-slate-500 mb-4 px-2">
                   <HelpCircle className="text-indigo-500" size={24}/>
                   <span className="text-sm font-black uppercase tracking-[0.2em]">Select the most accurate response</span>
                </div>
                <div className="grid grid-cols-1 gap-4">
                   {activeProblem?.options && (typeof activeProblem.options === 'string' ? JSON.parse(activeProblem.options) : activeProblem.options).map((opt, i) => (
                     <button 
                       key={i} 
                       onClick={() => setSelectedOption(String(opt))}
                       className={`flex items-center gap-6 p-6 rounded-[1.5rem] border-2 transition-all group text-left ${
                         selectedOption === String(opt) 
                           ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.1)] scale-[1.02]' 
                           : 'bg-[#13141A] border-slate-800/80 hover:border-slate-700'
                       }`}
                     >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-black text-xs ${
                          selectedOption === String(opt) ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700 text-slate-600 group-hover:border-slate-500'
                        }`}>
                          {String.fromCharCode(65 + i)}
                        </div>
                        <span className={`text-lg font-bold ${selectedOption === String(opt) ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'}`}>
                          {opt}
                        </span>
                     </button>
                   ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 bg-[#0A0A0B] p-12 flex flex-col items-center justify-center">
               <div className="max-w-2xl w-full space-y-8">
                 <div className="space-y-2">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Constructed Response</h3>
                    <p className="text-2xl font-bold text-white leading-tight">Provide your answer in the field below.</p>
                 </div>
                 <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-10 group-focus-within:opacity-30 transition-opacity"></div>
                    <textarea 
                      className="relative w-full h-48 bg-[#13141A] border border-slate-800 rounded-3xl p-8 text-xl text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder-slate-700 font-medium"
                      placeholder="Type your response here..."
                      value={selectedOption}
                      onChange={(e) => setSelectedOption(e.target.value)}
                    ></textarea>
                 </div>
                 <div className="flex items-center gap-3 text-slate-600 text-xs font-bold uppercase tracking-widest px-2">
                    <Info size={14}/> 
                    Evaluation is based on an exact match (case-insensitive)
                 </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default ExamEnvironment;
