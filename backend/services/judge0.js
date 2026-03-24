const axios = require('axios');

const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com/submissions';
const API_KEY = process.env.JUDGE0_API_KEY;

const headers = {
  'content-type': 'application/json',
  'X-RapidAPI-Key': API_KEY,
  'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
};

const submitCode = async (source_code, language_id, stdin) => {
  try {
    const options = {
      method: 'POST',
      url: JUDGE0_URL,
      params: { base64_encoded: 'false', fields: '*' },
      headers,
      data: { source_code, language_id, stdin: stdin || '' }
    };
    const response = await axios.request(options);
    return response.data.token;
  } catch (error) {
    console.error("Judge0 Submit Error:", error.response?.data || error.message);
    throw error;
  }
};

const pollSubmission = async (token) => {
  const options = {
    method: 'GET',
    url: `${JUDGE0_URL}/${token}`,
    params: { base64_encoded: 'false', fields: '*' },
    headers
  };
  
  while (true) {
    try {
      const response = await axios.request(options);
      const status = response.data.status.id;
      // Status 1 = In Queue, 2 = Processing
      if (status !== 1 && status !== 2) {
        return response.data;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch(error) {
       console.error("Judge0 Poll Error:", error.response?.data || error.message);
       throw error;
    }
  }
};

module.exports = { submitCode, pollSubmission };
