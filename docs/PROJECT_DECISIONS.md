# Project-Specific Decisions & Guidelines

This document tracks all major technical and architectural decisions made for the School Supplies Marketplace project.

**Last Updated**: 2025-10-31
**Current Stage**: Stage 1 - Basic Marketplace Foundation

---

## Technology Stack (Confirmed)

### Frontend
- **Framework**: Next.js 15 with App Router
  - *Reason*: Built-in SSR/SSG, API routes, excellent DX, Vercel optimization
- **Language**: TypeScript (strict mode enabled)
  - *Reason*: Type safety, better IDE support, fewer runtime errors
- **Styling**: Tailwind CSS
  - *Reason*: Rapid development, consistent design, small bundle size
- **UI Components**: shadcn/ui
  - *Reason*: Beautiful components, copy-paste approach, customizable, accessible

### State Management
- **Client State**: Zustand
  - *Reason*: Simple, minimal boilerplate, great TypeScript support
  - *Use Cases*: Cart, UI state (modals, sidebars), theme
- **Server State**: TanStack Query (React Query)
  - *Reason*: Excellent caching, automatic refetching, optimistic updates
  - *Use Cases*: API data, product catalogs, orders

### Backend
- **Database**: PostgreSQL via Supabase
  - *Reason*: Managed service, built-in auth, storage, real-time subscriptions
  - *Alternative Considered*: Self-hosted PostgreSQL (rejected due to ops overhead)
- **Authentication**: Supabase Auth
  - *Reason*: Integrated with database, supports RLS, multiple providers
- **API**: Next.js API Routes (App Router)
  - *Reason*: Co-located with frontend, serverless, easy deployment
- **ORM/Query Builder**: Supabase Client
  - *Reason*: Built-in with Supabase, supports TypeScript, RLS integration

### External Services
- **Email**: Resend
  - *Reason*: Better deliverability than Supabase email, modern API, affordable
  - *Alternative Considered*: Supabase built-in email (rejected - limited features)
- **Payments**: Stripe (Stage 4)
  - *Reason*: Industry standard, excellent docs, supports many payment methods
- **File Storage**: Supabase Storage
  - *Reason*: Integrated with database, CDN, automatic image optimization
- **Deployment**: Vercel
  - *Reason*: Built for Next.js, zero-config, excellent DX, automatic scaling

### Development Tools
- **Package Manager**: npm
  - *Reason*: Ubiquitous, well-supported
- **Linting**: ESLint
- **Formatting**: Prettier
- **Testing**: Jest + React Testing Library + Playwright
- **Type Checking**: TypeScript Compiler
- **CI/CD**: GitHub Actions (via Vercel)
- **Monitoring**: Sentry (Stage 9)

---

## Key Architectural Decisions

### 1. Monorepo vs. Separate Repos
**Decision**: Single repository (monorepo)
**Reasoning**:
- Simpler for a single team
- Easier to share types and utilities
- Single deployment
- Less complexity for early stages

### 2. App Router vs. Pages Router
**Decision**: Next.js App Router
**Reasoning**:
- Modern React features (Server Components, Streaming)
- Better performance
- Improved routing API
- Future of Next.js

### 3. Client-Side vs. Server-Side Rendering
**Decision**: Hybrid approach
- Product catalog: SSR for SEO
- Admin panel: CSR for dynamic content
- Marketing pages: SSG for performance
**Reasoning**: Best of both worlds, optimize per use case

### 4. Authentication Strategy
**Decision**: Supabase Auth with JWT
**Reasoning**:
- Built-in with database
- Row Level Security integration
- Social auth support out of the box
- Stateless (JWT)

### 5. Admin User Creation
**Decision**: Support multiple methods
1. API endpoint (`/api/admin/setup`) - one-time use
2. SQL script via Supabase Dashboard
3. Manual via Supabase Auth UI + SQL insert
**Reasoning**: Flexibility for different scenarios, fail-safes

### 6. Seed Data Strategy
**Decision**: No automatic seeding initially, manual data entry for testing
**Future**: Add seed scripts in Stage 2-3
**Reasoning**:
- Learn actual data needs through manual entry
- Avoid premature optimization
- Can create realistic test data based on real usage

### 7. Payment Flow
**Decision**: Stripe Checkout (not Payment Element initially)
**Reasoning** (Stage 4):
- Faster implementation
- Stripe handles PCI compliance
- Can switch to Payment Element later if needed

### 8. Image Upload Strategy
**Decision**: Direct upload to Supabase Storage from client
**Reasoning**:
- Supabase handles signed URLs
- Avoids server bandwidth
- Built-in CDN
- RLS policies for access control

### 9. API Versioning
**Decision**: Start with `/api/v1/` prefix
**Reasoning**:
- Plan for future changes
- Easier to maintain backwards compatibility
- Professional API structure

### 10. Error Handling
**Decision**: Centralized error handling with custom error classes
**Reasoning**:
- Consistent error responses
- Better logging
- Easier debugging
- Client can handle errors predictably

---

## Database Decisions

### 1. Primary Keys
**Decision**: UUIDs for all tables
**Reasoning**:
- Distributed-friendly
- No auto-increment collisions
- Security (not sequential)
- Easier data migration

### 2. Soft Deletes
**Decision**: Implement for critical tables (products, orders, users)
**Reasoning**:
- Data recovery
- Audit trails
- Legal/compliance requirements

### 3. Timestamps
**Decision**: Use `TIMESTAMP WITH TIME ZONE` for all timestamps
**Reasoning**:
- Timezone awareness
- International customers
- Accurate reporting

### 4. Row Level Security (RLS)
**Decision**: Enable RLS on all tables from the start
**Reasoning**:
- Security by default
- Prevents data leaks
- Fine-grained access control
- Works with Supabase Auth

### 5. Indexes
**Decision**: Add indexes proactively for:
- Foreign keys
- Frequently queried fields
- Search fields (GIN indexes for full-text)
**Reasoning**: Prevent performance issues as data grows

### 6. Migrations Strategy
**Decision**: One migration file per stage
**Reasoning**:
- Clear progression
- Easy to rollback
- Documents evolution
- Testing checkpoints

---

## State Management Decisions

### 1. Cart Storage
**Decision**:
- Guest users: Session storage + server-side cart table
- Logged-in users: Database-backed cart
**Reasoning**:
- Persist guest carts across page refreshes
- Merge carts on login
- Handle cart expiry

### 2. Product Caching
**Decision**: TanStack Query with 5-minute stale time
**Reasoning**:
- Reduce API calls
- Instant navigation
- Background refetching
- Configurable per query

### 3. Optimistic Updates
**Decision**: Use for cart operations
**Reasoning**:
- Better UX (instant feedback)
- Rollback on error
- Still validate server-side

---

## Security Decisions

### 1. Input Validation
**Decision**: Validate on both client and server
- Client: React Hook Form + Zod (UX)
- Server: Zod schemas (security)
**Reasoning**: Defense in depth

### 2. Rate Limiting
**Decision**: Implement rate limiting on API routes
- Auth endpoints: 5 req/15min
- General endpoints: 100 req/15min
**Reasoning**: Prevent abuse, DDoS protection

### 3. Environment Variables
**Decision**: Prefix client-side variables with `NEXT_PUBLIC_`
**Reasoning**: Clear distinction, Next.js convention, prevents accidental leaks

### 4. API Keys Storage
**Decision**: Never expose secret/admin keys to client
- Use server-side API routes for sensitive operations
- Supabase secret key (replaces old service_role key): server-only
- Supabase publishable key (replaces old anon key): client-safe
**Reasoning**: Security best practice, using Supabase's recommended publishable API keys for better security and key rotation

---

## Feature Flag Decisions

### Decision: Use environment variables for feature toggles
```env
NEXT_PUBLIC_FEATURE_KITS_ENABLED=false
NEXT_PUBLIC_FEATURE_SCHOOLS_ENABLED=false
```

**Reasoning**:
- Gradual rollout per stage
- A/B testing capability
- Easy enable/disable without code changes
- Per-environment control

---

## Testing Strategy

### 1. Test Coverage
**Decision**: Target 80% coverage minimum
**Reasoning**: Balance between quality and velocity

### 2. Testing Layers
**Decision**:
- Unit tests: Utilities, helpers, business logic
- Integration tests: API routes, database queries
- E2E tests: Critical user flows only
**Reasoning**: Test pyramid - most unit, fewer integration, minimal E2E

### 3. Test Database
**Decision**: Separate Supabase project for testing
**Reasoning**:
- Isolated environment
- Can reset easily
- Parallel test execution

---

## Code Organization

### 1. Feature-Based Structure
**Decision**: Organize by feature, not by type
```
src/features/products/
  ├── components/
  ├── hooks/
  ├── services/
  └── types/
```
**Reasoning**: Co-locate related code, easier to navigate

### 2. Import Aliases
**Decision**: Use `@/` alias for src directory
```typescript
import { Button } from '@/components/ui/button'
```
**Reasoning**: Cleaner imports, easier refactoring

### 3. Component Naming
**Decision**: PascalCase for components, kebab-case for files
```
ProductCard.tsx
product-detail-page.tsx
```
**Reasoning**: Clear distinction, convention

---

## Performance Decisions

### 1. Image Optimization
**Decision**: Use Next.js Image component + Supabase CDN
**Reasoning**: Automatic optimization, lazy loading, responsive images

### 2. Code Splitting
**Decision**: Use dynamic imports for heavy components
```typescript
const AdminPanel = dynamic(() => import('@/features/admin'))
```
**Reasoning**: Reduce initial bundle size

### 3. API Response Pagination
**Decision**: Default 20 items per page, max 100
**Reasoning**: Balance between UX and performance

---

## Documentation Standards

### 1. Code Comments
**Decision**: Comment "why" not "what"
**Reasoning**: Code should be self-documenting for "what"

### 2. API Documentation
**Decision**: Maintain API_DOCUMENTATION.md
**Reasoning**: Single source of truth, versioned with code

### 3. Database Schema
**Decision**: Document in DATABASE_SCHEMA.md
**Reasoning**: Easy reference, onboarding, planning

---

## Deployment Strategy

### 1. Environments
**Decision**:
- Development: Local
- Staging: Vercel (preview deployments)
- Production: Vercel (main branch)
**Reasoning**: Test before production, preview PRs

### 2. Database Migrations
**Decision**: Run migrations manually per environment
**Reasoning**: Control over timing, validate in staging first

### 3. Rollback Strategy
**Decision**: Keep previous deployment active, instant rollback via Vercel
**Reasoning**: Zero-downtime deployment, quick recovery

---

## Future Considerations

### Mobile App
**Decision**: Design API to be mobile-ready from day 1
**Future**: React Native app (Stage 10+)

### Internationalization
**Decision**: Design with i18n in mind (UTC timestamps, currency handling)
**Future**: Add multi-language support after MVP

### Multi-Vendor
**Decision**: Single vendor for now (our marketplace)
**Future**: Support third-party sellers (post-Stage 10)

---

## Decision Log

### 2025-10-31
- ✅ Confirmed entire tech stack
- ✅ Chose Resend over Supabase email
- ✅ Decided on flexible admin user creation
- ✅ Opted for manual seed data initially
- ✅ Confirmed staged development approach (10 stages)
- ✅ Created comprehensive documentation structure

---

## How to Use This Document

1. **Before Making a Decision**: Check if similar decision exists
2. **When Making a Decision**: Document it here with reasoning
3. **When Questioning a Decision**: Review reasoning, update if needed
4. **During Onboarding**: Review all decisions to understand project
5. **During Refactoring**: Ensure changes align with documented decisions

---

**Next Review Date**: End of Stage 1 (check all decisions still valid)
