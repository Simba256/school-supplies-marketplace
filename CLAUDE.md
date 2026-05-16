# School Supplies Marketplace — Project Instructions

> Full-stack e-commerce platform for school supplies. Serves both individual customers (B2C) and educational institutions (B2B). Grade-specific kits, school portal with teacher/admin roles, bulk ordering with approval workflows, barcode/QR tracking.

## Stack

- **Next.js 15** App Router + React 19 + TypeScript (strict)
- **Tailwind CSS** + shadcn/ui
- **Zustand** (client state) + **TanStack Query** (server state)
- **Supabase** (Postgres + Auth + Storage)
- **Resend** (email)
- **Stripe** (Stage 4+)
- **Vercel** + **Supabase Cloud** (deploy)

## Stage discipline

This project ships in **10 progressive stages**. Each stage is a complete, testable system that builds on the previous one.

- **Current stage**: see `STAGE_TRACKING.md`
- **Don't pull features forward** from future stages
- **Don't skip stages**

When implementing a feature, first verify it belongs to the current stage (per `STAGE_TRACKING.md`). If it's a future-stage feature, raise it instead of building it.

## Project-specific conventions

- **Supabase access**: through `src/lib/supabase/*` — never instantiate clients in components
- **Use publishable Supabase keys** (`sb_publishable_…`) on the client; **secret keys** (`sb_secret_…`) only server-side
- **RLS policies on every table** — never expose a table without RLS, even in early stages
- **Migrations**: in `supabase/migrations/`, named `{stage}_{number}_{description}.sql`. Update `DATABASE_SCHEMA.md` after each migration
- **API routes**: under `src/app/api/`. Validate inputs with Zod, return the standard `ApiResponse<T>` shape. Document new endpoints in `API_DOCUMENTATION.md`
- **Imports**: use `@/` alias
- **File naming**: components `PascalCase.tsx`, utils `kebab-case.ts`, types `kebab-case.types.ts`

## Code patterns

Reusable code patterns (API route shape, component shape, custom hook shape, Zustand store shape) live in `docs/AI_PATTERNS.md`. Reach for them when starting a new file in those categories.

## Tracking

`PROJECT_TRACKER.md` is the dashboard (current/recent/upcoming). `STAGE_TRACKING.md` is the per-stage scope checklist.

After completing any unit of work:
1. Flip the relevant boxes in `STAGE_TRACKING.md`
2. Move items in `PROJECT_TRACKER.md` (In Progress → Recently Completed)
3. Update doc that maps to what you changed (see table below)

## Doc map — what to update when

| You changed | Update |
|-------------|--------|
| New/changed API endpoint | `API_DOCUMENTATION.md` |
| New/changed table or migration | `DATABASE_SCHEMA.md` |
| Architectural decision | `PROJECT_DECISIONS.md` |
| Stage feature shipped | `STAGE_TRACKING.md` |
| Anything | `PROJECT_TRACKER.md` |

## Stage-specific gotchas

### Stage 4 (production readiness — payments)

Before launching Stripe integration, walk the production checklist in `STAGE_TRACKING.md`:
- RLS enabled on every table
- Auth rate limits configured
- Custom SMTP for emails
- SSL enforcement + security headers
- PITR backups enabled
- Load test passed
- New production API keys (never reuse dev keys)

`SETUP.md` has the post-deployment guide.

## Where to look

| Need | File |
|------|------|
| Current stage scope | `STAGE_TRACKING.md` |
| Current tasks | `PROJECT_TRACKER.md` |
| Tech decisions + reasoning | `PROJECT_DECISIONS.md` |
| Database schema | `DATABASE_SCHEMA.md` |
| API endpoints | `API_DOCUMENTATION.md` |
| Setup | `SETUP.md` |
| Business / stage details | `Business_Plan.md` |
| Code patterns (API/component/hook/store) | `docs/AI_PATTERNS.md` |
