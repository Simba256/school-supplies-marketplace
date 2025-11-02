# Setup Guide - School Supplies Marketplace

This guide will walk you through setting up the School Supplies Marketplace from scratch.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Supabase Setup](#supabase-setup)
3. [Resend Setup](#resend-setup)
4. [Local Development Setup](#local-development-setup)
5. [Database Setup](#database-setup)
6. [Storage Setup](#storage-setup)
7. [Creating the First Admin User](#creating-the-first-admin-user)
8. [Deployment Setup](#deployment-setup)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18.x or higher
  ```bash
  node --version  # Should be v18.x or higher
  ```

- **npm or pnpm**: Package manager
  ```bash
  npm --version   # or pnpm --version
  ```

- **Git**: Version control
  ```bash
  git --version
  ```

### Required Accounts
- [Supabase](https://supabase.com) account (free tier available)
- [Resend](https://resend.com) account (free tier: 100 emails/day)
- [Vercel](https://vercel.com) account (optional, for deployment)

---

## Supabase Setup

### 1. Create a New Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click **"New Project"**
3. Fill in project details:
   - **Name**: `school-supplies-marketplace` (or your choice)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free tier is fine to start

4. Wait for project to be provisioned (~2 minutes)

### 2. Get Your Supabase Credentials

Once your project is ready:

1. Go to **Settings** → **API**
2. Copy the following values (use the **new Publishable API keys**):

   ```
   Project URL: https://xxxxxxxxxxxxx.supabase.co
   Publishable (anon) key: sb_publishable_... (safe to expose)
   Secret key: sb_secret_... (keep this secret!)
   ```

   > **Note**: You may see older "anon/public" and "service_role" keys (JWT format) in the dashboard.
   > Supabase now recommends using the newer **Publishable** and **Secret** keys instead.
   > They offer better security and easier key rotation.

3. Save these for your `.env.local` file

### 3. Configure Supabase Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider:
   - ✅ Enable Email provider
   - ✅ Confirm email (recommended)
   - Set email templates if desired

3. (Optional) Configure email templates:
   - Go to **Authentication** → **Email Templates**
   - Customize confirmation and password reset emails

> **Note**: We'll configure Storage AFTER running database migrations (see Database Setup section)

---

## Resend Setup

### 1. Create a Resend Account

1. Go to [https://resend.com/signup](https://resend.com/signup)
2. Sign up with your email
3. Verify your email address

### 2. Get Your API Key

1. Go to **API Keys** in the dashboard
2. Click **"Create API Key"**
3. Name it: `school-supplies-marketplace`
4. Copy the API key (you won't see it again!)
5. Save it for your `.env.local` file

### 3. Verify Your Sending Domain (Optional for production)

For development, you can use Resend's test domain. For production:

1. Go to **Domains** → **Add Domain**
2. Enter your domain (e.g., `marketplace.yourdomain.com`)
3. Add the DNS records they provide to your domain provider
4. Wait for verification (can take a few minutes to 24 hours)

**For now**: Use the default `onboarding@resend.dev` for testing

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd school-supplies-marketplace
```

### 2. Install Dependencies

```bash
npm install
# or
pnpm install
```

This will install all required packages including:
- Next.js 15
- React 19
- Supabase client
- shadcn/ui components
- TanStack Query
- Zustand
- And more...

### 3. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual values:

```env
# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME="School Supplies Marketplace"

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxxxxxxxxxxxx

# Resend Configuration
RESEND_API_KEY=re_xxxxxxxxxxxxx
RESEND_FROM_EMAIL=orders@yourdomain.com

# Admin Configuration (for first admin creation)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=changeme123!
```

**Security Notes:**
- ⚠️ Never commit `.env.local` to version control
- ⚠️ Keep `SUPABASE_SERVICE_ROLE_KEY` secret (server-side only)
- ⚠️ Change default admin credentials immediately after setup

### 4. Verify Installation

```bash
npm run type-check
npm run lint
```

Both commands should complete without errors.

---

## Database Setup

### 1. Run Database Migrations

We'll set up all tables and relationships using the Supabase SQL Editor (recommended method):

**Option 1: Via Supabase SQL Editor (Recommended)**

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Click **"New Query"**
3. Copy the contents of `supabase/migrations/stage1_001_initial_schema.sql`
4. Paste and click **"Run"**
5. Then copy and run `supabase/migrations/stage1_002_fix_rls_policies.sql`

This creates:
- `users` table (extends Supabase auth.users)
- `categories` table
- `products` table
- `carts` and `cart_items` tables
- `orders` and `order_items` tables
- `addresses` table
- Initial indexes, triggers, and RLS policies

**Option 2: Via CLI (Alternative)**

```bash
npm run db:migrate
```

Note: This requires manual execution via SQL Editor as Supabase doesn't support programmatic migrations without the Supabase CLI.

### 2. Verify Database Structure

1. Go to Supabase Dashboard → **Table Editor**
2. You should see all tables created
3. Check **Database** → **Migrations** to see applied migrations

### 3. Apply Row Level Security (RLS) Policies

Our migrations include RLS policies for security:
- Users can only read their own orders
- Admin users can read/write all data
- Public can read products (but not modify)

Verify in Supabase → **Authentication** → **Policies**

---

## Storage Setup

Now that the database is set up with the `users` table, we can configure storage with proper admin-only policies.

### 1. Create Storage Bucket

1. Go to Supabase Dashboard → **Storage**
2. Click **"Create a new bucket"**
3. Configure bucket:
   - **Name**: `product-images`
   - **Public**: ✅ Yes (for product images)
   - **File size limit**: 5MB
   - **Allowed MIME types**: `image/*`

### 2. Set Up Storage Policies

Go to **Storage** → `product-images` bucket → **Policies** tab

#### Policy 1: Public Read Access

Click **"New Policy"** and configure:

- **Policy name**: `Public read access to product images`
- **Allowed operation**: `SELECT`
- **Target roles**: (leave empty for public access)
- **USING expression**:
  ```sql
  bucket_id = 'product-images'
  ```

#### Policy 2: Admin Upload Access

Click **"New Policy"** and configure:

- **Policy name**: `Admin users can upload product images`
- **Allowed operation**: `INSERT`
- **Target roles**: `authenticated`
- **WITH CHECK expression**:
  ```sql
  bucket_id = 'product-images'
  AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  ```

#### Policy 3: Admin Update Access

Click **"New Policy"** and configure:

- **Policy name**: `Admin users can update product images`
- **Allowed operation**: `UPDATE`
- **Target roles**: `authenticated`
- **USING expression**:
  ```sql
  bucket_id = 'product-images'
  AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  ```
- **WITH CHECK expression**:
  ```sql
  bucket_id = 'product-images'
  AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  ```

#### Policy 4: Admin Delete Access

Click **"New Policy"** and configure:

- **Policy name**: `Admin users can delete product images`
- **Allowed operation**: `DELETE`
- **Target roles**: `authenticated`
- **USING expression**:
  ```sql
  bucket_id = 'product-images'
  AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  ```

### 3. Verify Storage Policies

1. Go back to **Storage** → `product-images` → **Policies**
2. You should see all 4 policies listed
3. Verify that:
   - Anyone can read (SELECT) product images
   - Only admin users can upload/update/delete images

---

## Creating the First Admin User

### Method 1: Via Admin API Route (Recommended)

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Make a POST request to create admin:
   ```bash
   curl -X POST http://localhost:3000/api/admin/setup \
     -H "Content-Type: application/json" \
     -d '{
       "email": "admin@example.com",
       "password": "SecurePassword123!",
       "fullName": "Admin User"
     }'
   ```

3. This endpoint is only available on first run (disabled after first admin exists)

### Method 2: Via Supabase SQL Editor

1. Go to Supabase Dashboard → **SQL Editor**
2. Run this SQL:
   ```sql
   -- Create admin user in auth.users
   INSERT INTO auth.users (
     instance_id,
     id,
     aud,
     role,
     email,
     encrypted_password,
     email_confirmed_at,
     created_at,
     updated_at,
     raw_user_meta_data
   ) VALUES (
     '00000000-0000-0000-0000-000000000000',
     gen_random_uuid(),
     'authenticated',
     'authenticated',
     'admin@example.com',
     crypt('YourSecurePassword123!', gen_salt('bf')),
     now(),
     now(),
     now(),
     '{"full_name": "Admin User"}'::jsonb
   )
   RETURNING id;

   -- Note the returned ID and use it below

   -- Add admin role to users table
   INSERT INTO public.users (id, email, full_name, role)
   VALUES (
     'THE-ID-FROM-ABOVE',
     'admin@example.com',
     'Admin User',
     'admin'
   );
   ```

3. You can now log in with `admin@example.com` and your password

### Method 3: Via Supabase Dashboard (Simplest)

1. Go to **Authentication** → **Users** → **Add user**
2. Fill in:
   - Email: `admin@example.com`
   - Password: `YourSecurePassword123!`
   - ✅ Auto Confirm User
3. Click **Create user**
4. Note the user's UUID
5. Go to **SQL Editor** and run:
   ```sql
   INSERT INTO public.users (id, email, full_name, role)
   VALUES (
     'USER-UUID-FROM-STEP-4',
     'admin@example.com',
     'Admin User',
     'admin'
   );
   ```

---

## Start Development

```bash
npm run dev
```

Your app should now be running at `http://localhost:3000`

### Test the Setup

1. **Visit homepage**: `http://localhost:3000`
2. **Create an account**: Click "Sign Up"
3. **Log in as admin**: Use your admin credentials
4. **Access admin panel**: Navigate to `/admin` (only visible to admin users)

---

## Deployment Setup

### Deploy to Vercel

1. **Install Vercel CLI** (optional):
   ```bash
   npm i -g vercel
   ```

2. **Connect your repository**:
   - Push your code to GitHub
   - Go to [vercel.com](https://vercel.com)
   - Click **"New Project"**
   - Import your GitHub repository

3. **Configure environment variables**:
   - Add all variables from `.env.local`
   - ⚠️ Use production values (not localhost URLs)

4. **Deploy**:
   ```bash
   vercel --prod
   ```

### Post-Deployment

1. **Update Application URLs**
   - Update `NEXT_PUBLIC_APP_URL` in Vercel environment variables to your production URL
   - Update Supabase redirect URLs:
     - Go to Supabase → **Authentication** → **URL Configuration**
     - Add your Vercel URL to allowed redirect URLs
   - Update Resend from email to use verified domain

2. **Production API Keys**
   - Generate new Supabase keys for production (don't reuse development keys)
   - Go to Supabase → **Settings** → **API**
   - Copy new **Publishable** and **Secret** keys
   - Update in Vercel environment variables:
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...`
     - `SUPABASE_SERVICE_ROLE_KEY=sb_secret_...`

3. **Security Configuration (Supabase)**
   - **Enable MFA**: Go to your Supabase account settings → Enable MFA
   - **Enable SSL**: Supabase → Settings → Database → Enable "SSL Enforcement"
   - **Row Level Security**: Verify RLS is enabled on ALL tables
   - **Review Policies**: Test RLS policies with different user roles

4. **Auth Rate Limits** (Prevent abuse)
   - Go to Supabase → **Authentication** → **Rate Limits**
   - Configure these limits:
     - **Email Sign-up**: 2-5 per hour per IP (prevents spam accounts)
     - **Password Recovery**: 2 per hour per IP (prevents abuse)
     - **Token Refresh**: 1,800 per hour per IP (default, usually sufficient)
     - **MFA Verification**: 15 per minute per IP (prevents brute force)
     - **OTP Requests**: 360 per hour (adjust based on usage)
     - **OTP Resend Window**: 60 seconds (prevents spam)

5. **Email Configuration**
   - **Custom SMTP** (for professional emails):
     - Set up SendGrid, AWS SES, or similar
     - Go to Supabase → **Authentication** → **Email Templates**
     - Configure custom SMTP credentials
     - Add SPF, DKIM, DMARC DNS records
   - **Customize Email Templates**:
     - Welcome email
     - Password reset
     - Email confirmation
     - Include your branding

6. **Database Optimization**
   - **Check Indexes**: Go to Supabase → Database → Query Performance
   - **Enable PITR**: If database >4GB, enable Point-in-Time Recovery
     - Supabase → Settings → Database → Backups → Enable PITR
     - Provides second-level recovery (better than daily backups)
   - **Configure Backups**: Pro plan includes 7-day nightly backups

7. **Monitoring & Alerts**
   - **Subscribe to Status Page**: https://status.supabase.com
   - **Set up alerts**: Supabase → Settings → Database → Configure alerts
   - **Monitor performance**: Check query performance regularly
   - **Set up Sentry**: For application error tracking (Stage 9)

8. **Before Going Live** (Stage 4+)
   - [ ] Load test with expected traffic
   - [ ] Test backup restoration process
   - [ ] Verify all RLS policies working
   - [ ] Test all email flows
   - [ ] Configure production Stripe keys
   - [ ] Review security checklist in [STAGE_TRACKING.md](STAGE_TRACKING.md)

---

## Troubleshooting

### Common Issues

#### "Supabase client not initialized"
- Check that environment variables are set correctly
- Ensure `NEXT_PUBLIC_` prefix for client-side variables
- Restart development server after changing env variables

#### "Database connection failed"
- Verify Supabase project is active
- Check Supabase URL is correct (should end with `.supabase.co`)
- Ensure database password is correct

#### "Email not sending"
- Verify Resend API key is correct
- Check API key has proper permissions
- Look at Resend dashboard logs for errors
- Ensure `RESEND_FROM_EMAIL` is valid

#### "Migration failed"
- Check Supabase dashboard → Database → Migrations
- Verify no syntax errors in migration files
- Try running migrations one by one manually

#### "Port 3000 already in use"
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

### Getting Help

- Check [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) for database questions
- Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API questions
- Review [Technical_Guidelines.md](Technical_Guidelines.md) for architecture questions

---

## Next Steps

Once setup is complete:

1. ✅ Verify all tests pass: `npm run test`
2. ✅ Add sample products via admin panel
3. ✅ Test the complete purchase flow
4. ✅ Review [STAGE_TRACKING.md](STAGE_TRACKING.md) for Stage 1 checklist

**Setup complete!** You're ready to start developing. 🚀
