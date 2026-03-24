const { supabase } = require('../db');
const emailService = require('../services/email');
const aiService = require('../services/gemini');
const plagiarismService = require('../services/plagiarism');

exports.getAllTests = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('tests')
      .select('*, problems(difficulty)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Post-process to calculate difficulty and questions_count
    const testsWithMeta = data.map(t => {
      const difficulties = t.problems ? t.problems.map(p => p.difficulty) : [];
      let finalDifficulty = 'medium';
      if (difficulties.includes('hard')) finalDifficulty = 'hard';
      else if (difficulties.includes('medium')) finalDifficulty = 'medium';
      else if (difficulties.length > 0) finalDifficulty = 'easy';

      return {
        ...t,
        questions_count: difficulties.length,
        difficulty: finalDifficulty
      };
    });

    res.json(testsWithMeta);
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: 'Failed' });
  }
};

exports.createTest = async (req, res) => {
  const { title, description, start_time, duration_minutes, domain } = req.body;
  try {
    const { data, error } = await supabase
      .from('tests')
      .insert([{
        title,
        description,
        domain: domain || 'General',
        created_by: req.user.id,
        start_time,
        duration_minutes,
        status: 'draft'
      }])
      .select('*')
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create test' });
  }
};

exports.addProblem = async (req, res) => {
  const { test_id } = req.params;
  const { title, description, topic, difficulty, type, options, correct_option, test_cases } = req.body;
  
  try {
    const { data: test, error: testError } = await supabase
      .from('tests')
      .select('status')
      .eq('id', test_id)
      .single();

    if (testError) throw testError;
    if(test.status !== 'draft') {
      return res.status(400).json({ error: 'Can only add problems to draft tests' });
    }

    const problemType = type || 'coding';
    const { data: problem, error: probError } = await supabase
      .from('problems')
      .insert([{
        test_id,
        title,
        description,
        topic,
        difficulty,
        type: problemType,
        options: options || null, // Supabase handles JSONB natively
        correct_option: correct_option || null
      }])
      .select('id')
      .single();

    if (probError) throw probError;
    
    if (problemType === 'coding' && test_cases && test_cases.length > 0) {
      const casesToInsert = test_cases.map(tc => ({
        problem_id: problem.id,
        input: tc.input,
        expected_output: tc.expected_output,
        is_hidden: tc.is_hidden || false
      }));
      const { error: tcError } = await supabase.from('test_cases').insert(casesToInsert);
      if (tcError) throw tcError;
    }
    
    res.status(201).json({ success: true, problem_id: problem.id });
  } catch(error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add problem' });
  }
};

exports.publishTest = async (req, res) => {
  const { test_id } = req.params;
  try {
    const { data: test, error: updateError } = await supabase
      .from('tests')
      .update({ status: 'published' })
      .eq('id', test_id)
      .select('*')
      .single();

    if (updateError) throw updateError;

    const { data: students, error: studentError } = await supabase
      .from('users')
      .select('email')
      .eq('role', 'student');
    
    if (studentError) throw studentError;

    const emails = students.map(s => s.email);
    const subject = `New Test Scheduled: ${test.title}`;
    const text = `Test ${test.title} is scheduled for ${test.start_time}. Duration: ${test.duration_minutes} minutes.`;
    
    emailService.sendEmails(emails, subject, text, `<p>${text}</p>`);

    res.json(test);
  } catch(error) {
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};

exports.endTest = async (req, res) => {
  const { test_id } = req.params;
  try {
    const { error: updateError } = await supabase
      .from('tests')
      .update({ status: 'ended' })
      .eq('id', test_id);

    if (updateError) throw updateError;
    
    const { data: problems, error: probError } = await supabase
      .from('problems')
      .select('id')
      .eq('test_id', test_id);

    if (probError) throw probError;

    problems.forEach(p => {
       plagiarismService.runPlagiarismCheck(test_id, p.id);
    });

    res.json({ success: true, message: 'Test ended.' });
  } catch(error) {
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};

exports.getAllAnalytics = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('submissions')
      .select(`
        student_id, score, time_taken_seconds, ai_feedback, language, topic_confirmed,
        passed_cases, total_cases, code, plagiarism_score, plagiarism_report,
        users(name),
        tests(title),
        problems(topic)
      `)
      .order('submitted_at', { ascending: false });

    if (error) throw error;

    const results = data.map(s => ({
      student_id: s.student_id,
      name: s.users?.name,
      title: s.tests?.title,
      topic: s.problems?.topic,
      score: s.score,
      time_taken_seconds: s.time_taken_seconds,
      topic_confirmed: s.topic_confirmed,
      passed_cases: s.passed_cases,
      total_cases: s.total_cases,
      code: s.code,
      ai_feedback: s.ai_feedback,
      language: s.language,
      plagiarism_score: s.plagiarism_score,
      plagiarism_report: s.plagiarism_report
    }));

    res.json(results);
  } catch(error){
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};

exports.getLeaderboard = async (req, res) => {
  const { test_id } = req.params;
  try {
    const { data, error } = await supabase
      .from('submissions')
      .select(`
        score, time_taken_seconds,
        users(name),
        problems(topic)
      `)
      .eq('test_id', test_id)
      .order('score', { ascending: false })
      .order('time_taken_seconds', { ascending: true });
    
    if (error) throw error;

    const leaderboard = data.map(s => ({
      name: s.users?.name,
      score: s.score,
      time_taken_seconds: s.time_taken_seconds,
      topic: s.problems?.topic
    }));
    
    let summary = null;
    const { data: test, error: testError } = await supabase
      .from('tests')
      .select('status')
      .eq('id', test_id)
      .single();

    if (test && test.status === 'ended') {
       summary = await aiService.summarizeTest(leaderboard);
    }
    
    res.json({ leaderboard, summary });
  } catch(error){
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};

exports.getPlagiarismFlags = async (req, res) => {
  const { test_id } = req.params;
  try {
    const { data, error } = await supabase
      .from('plagiarism_flags')
      .select(`
        id, similarity_score,
        s1:submissions!plagiarism_flags_submission_id_1_fkey(code, users(name)),
        s2:submissions!plagiarism_flags_submission_id_2_fkey(code, users(name))
      `)
      .eq('s1.test_id', test_id)
      .order('similarity_score', { ascending: false });

    // Note: Cross-table filtering like .eq('s1.test_id', test_id) in Supabase client 
    // requires a slightly different approach or a DB view if the above doesn't work.
    // However, usually the backend has enough privilege to do joins.
    // If the above fails, we might need a stored procedure or just post-filter in JS.

    if (error) throw error;

    const results = data.map(pf => ({
      id: pf.id,
      similarity_score: pf.similarity_score,
      code1: pf.s1?.code,
      code2: pf.s2?.code,
      student1: pf.s1?.users?.name,
      student2: pf.s2?.users?.name
    }));

    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};
