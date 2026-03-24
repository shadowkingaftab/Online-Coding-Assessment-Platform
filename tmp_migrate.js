const db = require('./backend/db');

async function migrate() {
  try {
    console.log("Adding domain to tests...");
    await db.query(`ALTER TABLE tests ADD COLUMN IF NOT EXISTS domain VARCHAR(100) DEFAULT 'General'`);

    console.log("Adding type, options, correct_option to problems...");
    await db.query(`ALTER TABLE problems ADD COLUMN IF NOT EXISTS type VARCHAR(50) DEFAULT 'coding'`);
    await db.query(`ALTER TABLE problems ADD COLUMN IF NOT EXISTS options JSONB`);
    await db.query(`ALTER TABLE problems ADD COLUMN IF NOT EXISTS correct_option TEXT`);
    
    console.log("Adding plagiarism columns to submissions...");
    await db.query(`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS plagiarism_score INTEGER`);
    await db.query(`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS plagiarism_report TEXT`);

    console.log("Migration completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed", err);
    process.exit(1);
  }
}

migrate();
