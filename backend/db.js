const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase Client (Using URL and Service Role Key)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

module.exports = {
  supabase,
  // Helper to maintain some structure if needed, but primary use will be supabase.from()...
  query: async (text, params) => {
    // Note: The Supabase JS client doesn't support raw SQL directly like 'pg'.
    // We are refactoring controllers to use .from().select() etc.
    console.warn("Raw SQL query called. This should be refactored to use Supabase Client syntax.");
    throw new Error("Raw SQL not supported with Supabase Client. Please use supabase.from() properties.");
  }
};
