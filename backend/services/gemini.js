const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const getFeedback = async (problemDesc, code, passedCases, totalCases, isTextOnly = false) => {
  const prompt = isTextOnly 
    ? `Problem: ${problemDesc}\n\nStudent Answer:\n${code}\n\nPlease evaluate this descriptive answer for correctness and check for potential plagiarism (e.g., if it looks like a standard definition copied from a textbook or AI).`
    : `Problem: ${problemDesc}\n\nStudent code:\n${code}\n\nTest results: ${passedCases}/${totalCases} test cases passed.`;
  
  const systemPrompt = isTextOnly
    ? `You are a coding mentor and academic integrity officer. Evaluate the student's text answer and return a JSON object:
{
  "explanation": "Brief evaluation of the answer",
  "score_recommendation": 0-100,
  "plagiarism_probability": 0-100,
  "plagiarism_reasoning": "Why you suspect plagiarism or why it looks original",
  "topic_confirmed": "The core technical topic"
}
Return only JSON.`
    : `You are a coding mentor. Given a problem, a student's solution, and their test results, return a JSON object with exactly these fields:
{
  "time_complexity": "O(...)",
  "space_complexity": "O(...)",
  "hint": "One specific, actionable improvement suggestion in plain English under 40 words",
  "topic_confirmed": "one of: Arrays, Strings, Dynamic Programming, Trees, Graphs, Sorting, Recursion, HashMaps, Binary Search, Math"
}
Return only the JSON. No extra text.`;

  try {
    const result = await model.generateContent([systemPrompt, prompt]);
    const response = await result.response;
    const text = response.text();
    const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || '{}';
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    return null;
  }
};

const summarizeTest = async (submissionsData) => {
  const prompt = `Summarize this class performance based on these submissions:\n${JSON.stringify(submissionsData)}`;
  const systemPrompt = `You are an analytics engine for an online coding platform. Summarize the test performance based on the provided student submissions. Briefly discuss the hardest problem, common mistakes, and average accuracy per topic. Keep it strictly to concise Markdown, suitable for a dashboard.`;
  
  try {
    const result = await model.generateContent([systemPrompt, prompt]);
    const response = await result.response;
    return response.text();
  } catch(error) {
    console.error('Gemini API Error:', error.message);
    return "Error generating summary.";
  }
}

module.exports = { getFeedback, summarizeTest };
