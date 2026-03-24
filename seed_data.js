require('dotenv').config({ path: './backend/.env' });
const { supabase } = require('./backend/db');
const bcrypt = require('bcrypt');

async function seed() {
  try {
    console.log("Seeding HackArena database via Supabase Client...");
    console.log("Using URL:", process.env.SUPABASE_URL);

    // Create Admin
    const adminPass = await bcrypt.hash('admin123', 10);
    const { data: adminData, error: adminError } = await supabase
      .from('users')
      .upsert([{ name: 'System Admin', email: 'admin@hackarena.com', password: adminPass, role: 'admin' }], { onConflict: 'email' })
      .select('id')
      .single();
    
    if (adminError) throw adminError;
    const adminId = adminData.id;

    // Create Student
    const studentPass = await bcrypt.hash('student123', 10);
    const { data: studentData, error: studentError } = await supabase
      .from('users')
      .upsert([{ name: 'Test Student', email: 'student@hackarena.com', password: studentPass, role: 'student' }], { onConflict: 'email' })
      .select('id')
      .single();
    
    if (studentError) throw studentError;
    const studentId = studentData.id;

    // Create sample tests
    const testDomains = ['Full Stack', 'Generative AI', 'Object Oriented Programming'];
    for (const domain of testDomains) {
      const { data: testRows, error: testError } = await supabase
        .from('tests')
        .insert([{
          title: `${domain} Foundations`,
          description: `Comprehensive assessment for ${domain} concepts.`,
          domain: domain,
          created_by: adminId,
          start_time: new Date().toISOString(),
          duration_minutes: 60,
          status: 'published'
        }])
        .select('id')
        .single();
      
      if (testError) throw testError;
      const testId = testRows.id;

      // Add Problems
      await supabase.from('problems').insert([
        {
          test_id: testId,
          title: `Basics of ${domain}`,
          description: `Identify the core principles of ${domain}.`,
          topic: 'Fundamentals',
          difficulty: 'easy',
          type: 'short_answer'
        },
        {
          test_id: testId,
          title: `Advanced ${domain} Logic`,
          description: `Solve the following challenge using ${domain} best practices.`,
          topic: 'Logic',
          difficulty: 'hard',
          type: 'coding'
        }
      ]);
    }

    console.log("Seeding completed successfully!");
    console.log("Login Credentials:");
    console.log("Admin: admin@hackarena.com / admin123");
    console.log("Student: student@hackarena.com / student123");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exit(1);
  }
}

seed();
