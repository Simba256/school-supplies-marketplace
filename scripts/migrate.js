const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: Missing Supabase environment variables');
  console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function runMigrations() {
  const migrationsDir = path.join(__dirname, '../supabase/migrations');

  console.log('🚀 Starting database migrations...\n');

  try {
    const files = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      console.log('⚠️  No migration files found in', migrationsDir);
      return;
    }

    console.log(`📁 Found ${files.length} migration file(s):\n`);

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');

      console.log(`   Running: ${file}...`);

      const { error } = await supabase.rpc('exec_sql', { sql_string: sql }).catch(async () => {
        // If exec_sql function doesn't exist, try direct execution
        // This uses the Supabase Admin API
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseServiceKey,
            'Authorization': `Bearer ${supabaseServiceKey}`
          },
          body: JSON.stringify({ sql_string: sql })
        });

        if (!response.ok) {
          // Fall back to executing via postgres connection
          // For now, we'll use a workaround with the SQL editor
          throw new Error('Unable to execute SQL. Please run migrations manually via Supabase SQL Editor.');
        }

        return { error: null };
      });

      if (error) {
        console.error(`   ❌ Error in ${file}:`, error.message);
        process.exit(1);
      }

      console.log(`   ✅ ${file} completed\n`);
    }

    console.log('🎉 All migrations completed successfully!\n');
    console.log('Next steps:');
    console.log('1. Configure storage bucket (see SETUP.md)');
    console.log('2. Create your first admin user\n');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\n💡 Alternative: Run the migration manually:');
    console.error('1. Go to Supabase Dashboard → SQL Editor');
    console.error('2. Copy the contents of supabase/migrations/stage1_001_initial_schema.sql');
    console.error('3. Paste and run in the SQL Editor\n');
    process.exit(1);
  }
}

runMigrations();
