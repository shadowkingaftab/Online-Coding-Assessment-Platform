const { supabase } = require('../db');

const normalizeCode = (code) => {
  let text = code.replace(/\/\/.*$/gm, '');
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  text = text.replace(/\s+/g, ' ').trim();
  const keywords = ['let ', 'var ', 'const ', 'function ', 'def ', 'class '];
  keywords.forEach(kw => { text = text.split(kw).join('KW_'); });
  return text;
};

const getShingles = (str, n = 4) => {
  const shingles = new Set();
  for (let i = 0; i <= str.length - n; i++) {
    shingles.add(str.substring(i, i + n));
  }
  return shingles;
};

const calculateJaccard = (set1, set2) => {
  let intersection = 0;
  for (let elem of set1) {
    if (set2.has(elem)) intersection++;
  }
  const union = set1.size + set2.size - intersection;
  return union === 0 ? 0 : intersection / union;
};

const runPlagiarismCheck = async (test_id, problem_id) => {
  setImmediate(async () => {
    console.log(`Running plagiarism check for Test ${test_id}, Problem ${problem_id}`);
    try {
      const { data: submissions, error } = await supabase
        .from('submissions')
        .select('id, code')
        .eq('test_id', test_id)
        .eq('problem_id', problem_id);

      if (error) throw error;

      for (let i = 0; i < submissions.length; i++) {
        for (let j = i + 1; j < submissions.length; j++) {
          const sub1 = submissions[i];
          const sub2 = submissions[j];

          const norm1 = normalizeCode(sub1.code);
          const norm2 = normalizeCode(sub2.code);
          const shingles1 = getShingles(norm1);
          const shingles2 = getShingles(norm2);
          const score = calculateJaccard(shingles1, shingles2);

          if (score > 0.70) {
            await supabase
              .from('plagiarism_flags')
              .insert([{
                submission_id_1: sub1.id,
                submission_id_2: sub2.id,
                similarity_score: score
              }]);
            console.log(`Flagged plagiarism between ${sub1.id} and ${sub2.id} with score ${score}`);
          }
        }
      }
    } catch (error) {
      console.error("Plagiarism Check Error:", error);
    }
  });
};

module.exports = { runPlagiarismCheck, normalizeCode, calculateJaccard };
