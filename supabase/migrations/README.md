# Database Migrations

This folder contains all database migration files for the School Supplies Marketplace.

## Current Migrations

### Stage 1: Basic Marketplace Foundation

1. **stage1_001_initial_schema.sql**
   - Creates all core tables (users, categories, products, carts, orders, addresses)
   - Sets up indexes for performance
   - Creates triggers for auto-updating timestamps and order number generation
   - Enables Row Level Security (RLS) on all tables
   - Creates initial RLS policies

2. **stage1_002_fix_rls_policies.sql**
   - Fixes infinite recursion issue in RLS policies
   - Updates all policies to use non-recursive pattern
   - Improves policy performance

## How to Run Migrations

### Option 1: Via Supabase SQL Editor (Recommended)

1. Go to your Supabase Dashboard → **SQL Editor**
2. Click **"New Query"**
3. Copy the contents of the migration file (in order)
4. Paste and click **"Run"**
5. Repeat for each migration file in sequence

### Option 2: Via CLI (If using Supabase CLI)

```bash
supabase db push
```

### Option 3: Via npm script (Manual approach)

```bash
npm run db:migrate
```

Note: This script requires manual copy-paste to SQL Editor as it's a simplified version.

## Migration Naming Convention

Format: `stage{X}_{number}_{description}.sql`

Examples:
- `stage1_001_initial_schema.sql`
- `stage1_002_fix_rls_policies.sql`
- `stage2_001_kits_tables.sql`

## Important Notes

- ⚠️ Always run migrations in numerical order
- ⚠️ Never modify a migration file after it's been run
- ⚠️ Create a new migration file if you need to make changes
- ✅ Test migrations on a development database first
- ✅ Always backup your database before running migrations in production

## Rollback

If you need to rollback a migration, create a new migration file with the rollback logic. Do not delete or modify existing migrations.

Example:
- Original: `stage2_001_kits_tables.sql`
- Rollback: `stage2_002_rollback_kits_tables.sql`

## Migration History

| Date | Migration | Description | Status |
|------|-----------|-------------|--------|
| 2025-11-01 | stage1_001_initial_schema.sql | Initial database schema | ✅ Applied |
| 2025-11-01 | stage1_002_fix_rls_policies.sql | Fix RLS policy recursion | ✅ Applied |

---

For more information, see:
- [DATABASE_SCHEMA.md](../../docs/DATABASE_SCHEMA.md) - Complete schema documentation
- [SETUP.md](../../docs/SETUP.md) - Setup instructions
- [STAGE_TRACKING.md](../../docs/STAGE_TRACKING.md) - Development progress
