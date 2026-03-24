const { supabase } = require('../db');
const judge0Service = require('../services/judge0');
const aiService = require('../services/gemini');

exports.getPublishedTests = async (req, res) => {
  const { domain } = req.query;
  try {
    let query = supabase
      .from('tests')
      .select('*, problems(id)')
      .in('status', ['published', 'ended'])
      .order('start_time', { ascending: false });

    if (domain && domain !== 'all') {
      query = query.eq('domain', domain);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Post-process to get questions_count like the original SQL
    const tests = data.map(t => ({
      ...t,
      questions_count: t.problems ? t.problems.length : 0
    }));

    res.json(tests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch tests' });
  }
};

exports.getTestDetails = async (req, res) => {
  const { test_id } = req.params;
  try {
    const { data: test, error: testError } = await supabase
      .from('tests')
      .select('*')
      .eq('id', test_id)
      .single();
    
    if (testError) throw testError;

    const { data: problems, error: probError } = await supabase
      .from('problems')
      .select('id, title, description, topic, difficulty, type, options')
      .eq('test_id', test_id);
    
    if (probError) throw probError;

    res.json({ test, problems });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch test details' });
  }
};

exports.submitCode = async (req, res) => {
  const { test_id, problem_id } = req.params;
  const { code, language, time_taken_seconds } = req.body;
  
  try {
    const { data: problem, error: probError } = await supabase
      .from('problems')
      .select('description, type, correct_option')
      .eq('id', problem_id)
      .single();
    
    if (probError) throw probError;

    const isMcq = problem.type === 'mcq';
    const isShortAnswer = problem.type === 'short_answer';
    
    let passed = 0;
    let totalCases = 1;
    let score = 0;
    
    if (isMcq || isShortAnswer) {
      passed = (code.trim().toLowerCase() === problem.correct_option.trim().toLowerCase()) ? 1 : 0;
      score = passed === 1 ? 100 : 0;
    } else {
      const langMap = { 'python': 71, 'javascript': 63, 'c++': 54, 'java': 62 };
      const langId = langMap[language?.toLowerCase()] || 71;
      
      const { data: testCases, error: tcError } = await supabase
        .from('test_cases')
        .select('*')
        .eq('problem_id', problem_id);
      
      if (tcError) throw tcError;
      totalCases = Math.max(testCases.length, 1);
      
      for(let tc of testCases) {
        const token = await judge0Service.submitCode(code, langId, tc.input);
        const result = await judge0Service.pollSubmission(token);
        if (result.status.id === 3 && result.stdout != null && result.stdout.trim() === tc.expected_output.trim()) {
          passed++;
        }
      }
      score = Math.round((passed / totalCases) * 100);
    }
    
    const aiFeedback = await aiService.getFeedback(
      problem.description, 
      code, 
      passed, 
      totalCases, 
      isShortAnswer
    );
    
    const plagiarismScore = isShortAnswer ? aiFeedback?.plagiarism_probability : null;
    const plagiarismReport = isShortAnswer ? aiFeedback?.plagiarism_reasoning : null;

    const { data: submission, error: subError } = await supabase
      .from('submissions')
      .insert([{
        student_id: req.user.id,
        problem_id,
        test_id,
        code,
        language: language || (isShortAnswer ? 'short_answer' : 'mcq'),
        score,
        time_taken_seconds: parseInt(time_taken_seconds),
        passed_cases: passed,
        total_cases: totalCases,
        ai_feedback: JSON.stringify(aiFeedback),
        topic_confirmed: aiFeedback?.topic_confirmed || 'Unknown',
        plagiarism_score: plagiarismScore,
        plagiarism_report: plagiarismReport
      }])
      .select('*')
      .single();

    if (subError) throw subError;

    const io = req.app.get('io');
    if (io) {
      io.emit('score_update', { student_id: req.user.id, name: req.user.name, score, time_taken: time_taken_seconds, test_id, plagiarism_score: plagiarismScore });
    }

    res.json(submission);
  } catch (error) {
    console.error("Submission Error", error);
    res.status(500).json({ error: 'Evaluation failed' });
  }
};

exports.reportViolation = async (req, res) => {
  const { test_id } = req.params;
  const { type } = req.body;
  
  try {
    const { data: existing, error: fetchError } = await supabase
      .from('violations')
      .select('id, count')
      .eq('student_id', req.user.id)
      .eq('test_id', test_id)
      .eq('type', type)
      .single();
    
    if (existing) {
      const { error: updateError } = await supabase
        .from('violations')
        .update({ count: existing.count + 1 })
        .eq('id', existing.id);
      if (updateError) throw updateError;
      res.json({ success: true, count: existing.count + 1 });
    } else {
      const { error: insertError } = await supabase
        .from('violations')
        .insert([{ student_id: req.user.id, test_id, type, count: 1 }]);
      if (insertError) throw insertError;
      res.json({ success: true, count: 1 });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('submissions')
      .select(`
        score, time_taken_seconds, topic_confirmed,
        problems(topic),
        tests(title)
      `)
      .eq('student_id', req.user.id);
    
    if (error) throw error;
    
    // Flatten result for frontend as SQL JOIN would
    const flattened = data.map(s => ({
      score: s.score,
      time_taken_seconds: s.time_taken_seconds,
      topic_confirmed: s.topic_confirmed,
      topic: s.problems?.topic,
      title: s.tests?.title
    }));

    res.json(flattened);
  } catch(error) {
    console.error(error);
    res.status(500).json({ error: 'Failed' });
  }
};
