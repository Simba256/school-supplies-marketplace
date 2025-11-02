# Claude AI Assistant Guide

This document provides context and guidelines for AI assistants (like Claude) working on the School Supplies Marketplace project.

**Last Updated**: 2025-10-31
**Current Stage**: Stage 1 - Basic Marketplace Foundation

---

## Project Overview

**What is this project?**
A full-stack e-commerce platform for school supplies serving both individual customers (B2C) and educational institutions (B2B). The platform features grade-specific product bundles, inventory management, order tracking with barcodes, and multi-level approval workflows for bulk school orders.

**Key Differentiators:**
- Dual market (B2C + B2B)
- Grade-specific product kits
- School portal with teacher/admin roles
- Bulk ordering with approval workflows
- Barcode/QR tracking system

---

## Development Approach

### Staged Development
This project is built in **10 progressive stages**. Each stage:
- Builds on the previous stage
- Delivers a fully functional system
- Must be tested thoroughly before moving to the next stage
- Takes 1-2 weeks to complete

**Critical Rule**: Never skip stages or build features from future stages prematurely.

**Current Stage**: Stage 1 (Basic Marketplace)
**See**: STAGE_TRACKING.md for detailed checklists

### Testing Philosophy
- Test after each major feature
- Run full test suite before moving to next stage
- Manual testing is acceptable in early stages
- Automated tests added progressively

---

## Tech Stack

### Frontend
- Next.js 15 (App Router, React 19)
- TypeScript (strict mode)
- Tailwind CSS + shadcn/ui
- Zustand (client state)
- TanStack Query (server state)

### Backend
- Next.js API Routes
- Supabase (PostgreSQL + Auth + Storage)
- Resend (email service)
- Stripe (Stage 4+)

### Deployment
- Vercel (hosting)
- Supabase Cloud (database)

**See**: PROJECT_DECISIONS.md for full tech stack reasoning

---

## Project Structure

```
school-supplies-marketplace/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (public)/          # Public routes
│   │   ├── (protected)/       # Auth required
│   │   ├── (admin)/          # Admin only
│   │   └── api/              # API routes
│   ├── components/
│   │   ├── ui/               # shadcn components
│   │   ├── features/         # Feature components
│   │   └── layouts/          # Layouts
│   ├── lib/
│   │   ├── supabase/         # Supabase utilities
│   │   ├── api/             # API functions
│   │   └── utils/           # Helpers
│   ├── hooks/                # Custom hooks
│   ├── stores/              # Zustand stores
│   ├── types/               # TypeScript types
│   └── config/              # Configuration
├── supabase/
│   └── migrations/          # Database migrations
├── docs/                     # Documentation
└── public/                  # Static assets
```

---

## Key Documentation Files

Before making changes, review:

1. **README.md** - Project overview and quick start
2. **STAGE_TRACKING.md** - Current stage requirements and checklist
3. **DATABASE_SCHEMA.md** - All database tables and relationships
4. **API_DOCUMENTATION.md** - API endpoints reference
5. **PROJECT_DECISIONS.md** - Technical decisions and reasoning
6. **SETUP.md** - Setup and configuration instructions
7. **Business_Plan.md** - Business requirements and stage details
8. **Technical_Guidelines.md** - Architecture and coding standards

---

## Working with This Project

### When Starting a New Session

1. **Check current stage**: Look at STAGE_TRACKING.md
2. **Review checklist**: See what's completed and what's next
3. **Understand context**: Read relevant docs for the task
4. **Ask clarifying questions**: If anything is unclear

### When Implementing Features

1. **Verify stage**: Only implement features for current stage
2. **Check DATABASE_SCHEMA.md**: Ensure tables exist for this stage
3. **Check API_DOCUMENTATION.md**: Follow documented API patterns
4. **Follow PROJECT_DECISIONS.md**: Adhere to architectural decisions
5. **Update STAGE_TRACKING.md**: Check off completed items

### When Creating New Files

1. **Follow project structure**: Place files in correct locations
2. **Use TypeScript**: All code files should be `.ts` or `.tsx`
3. **Follow naming conventions**:
   - Components: `PascalCase.tsx`
   - Utilities: `kebab-case.ts`
   - Types: `kebab-case.types.ts`
4. **Add imports**: Use `@/` alias for imports

### When Modifying the Database

1. **Create migration file**: Don't modify schema directly
2. **Name migrations**: `{stage}_{number}_{description}.sql`
3. **Update DATABASE_SCHEMA.md**: Document all changes
4. **Add RLS policies**: Security first
5. **Create indexes**: For foreign keys and frequently queried fields

### When Creating API Routes

1. **Follow REST conventions**: Use proper HTTP methods
2. **Consistent response format**: Use standard ApiResponse type
3. **Add validation**: Zod schemas for all inputs
4. **Add authentication**: Protect routes appropriately
5. **Update API_DOCUMENTATION.md**: Document new endpoints
6. **Error handling**: Use custom error classes

### When Writing Tests

1. **Test critical paths**: Auth, checkout, payment
2. **Use descriptive names**: Clear test descriptions
3. **Test error cases**: Not just happy paths
4. **Mock external services**: Supabase, Stripe, Resend

---

## Code Patterns to Follow

### API Route Pattern
```typescript
// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1),
  price: z.number().positive()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = schema.parse(body)

    // Business logic here

    return NextResponse.json({
      success: true,
      data: result
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message
      }
    }, { status: 400 })
  }
}
```

### Component Pattern
```typescript
// src/components/features/products/ProductCard.tsx
import { Card } from '@/components/ui/card'
import { Product } from '@/types/product.types'

interface ProductCardProps {
  product: Product
  onAddToCart?: (productId: string) => void
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Card>
      {/* Component implementation */}
    </Card>
  )
}
```

### Custom Hook Pattern
```typescript
// src/hooks/useCart.ts
import { useQuery, useMutation } from '@tanstack/react-query'
import { cartApi } from '@/lib/api/cart'

export function useCart() {
  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart
  })

  const addItem = useMutation({
    mutationFn: cartApi.addItem,
    onSuccess: () => {
      // Invalidate cart query
    }
  })

  return { cart, addItem }
}
```

### Zustand Store Pattern
```typescript
// src/stores/cart.store.ts
import { create } from 'zustand'

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  addItem: (item) => set((state) => ({
    items: [...state.items, item]
  })),
  removeItem: (id) => set((state) => ({
    items: state.items.filter(i => i.id !== id)
  }))
}))
```

---

## Common Tasks Guide

### Adding a New Feature
1. Verify it's in current stage
2. Check if database tables exist (or create migration)
3. Create API endpoints
4. Create UI components
5. Add to appropriate page/route
6. Test thoroughly
7. Update documentation

### Adding a New Database Table
1. Add to supabase/migrations/
2. Include RLS policies
3. Add indexes
4. Update DATABASE_SCHEMA.md
5. Create TypeScript types
6. Run migration

### Adding a New API Endpoint
1. Create route file
2. Add validation schema
3. Implement business logic
4. Add authentication if needed
5. Update API_DOCUMENTATION.md
6. Test endpoint

### Fixing a Bug
1. Identify the root cause
2. Write a test that reproduces it
3. Fix the bug
4. Verify test passes
5. Check for similar issues elsewhere

---

## Important Constraints

### ⚠️ Never Do This:
- Skip stages or build future features early
- Expose secret keys to client (use publishable keys for client-side)
- Skip input validation on server
- Hard-code sensitive data
- Commit `.env.local` file
- Modify production database directly
- Push to main without testing
- Use development API keys in production
- Deploy without enabling Row Level Security (RLS)

### ✅ Always Do This:
- Follow the current stage checklist
- Validate inputs on both client and server
- Use TypeScript strict mode
- Add proper error handling
- Update documentation when making changes
- Test before moving to next task
- Use environment variables for config
- Check STAGE_TRACKING.md frequently
- Use Supabase **publishable** keys (sb_publishable_...) for client-side
- Use Supabase **secret** keys (sb_secret_...) for server-side only
- Review production checklist in STAGE_TRACKING.md before going live

---

## Stage-Specific Guidelines

### Stage 1 (Current)
- **Focus**: Basic marketplace functionality
- **No Payment**: Capture order details only
- **No Inventory**: Don't deduct stock yet
- **Simple Admin**: Basic CRUD for products
- **Tables**: users, categories, products, carts, orders, addresses

### Stage 2 (Next)
- **Focus**: Kits/Bundles
- **New Tables**: kits, kit_items
- **Features**: Bundle pricing, grade level filtering

### Stage 3-10
- See STAGE_TRACKING.md for detailed requirements
- Don't implement until previous stages complete

### Stage 4: Production Readiness
- **Important**: Before launching with payment integration
- Complete **Production Readiness checklist** in STAGE_TRACKING.md
- Key items:
  - Enable Row Level Security (RLS) on all tables
  - Configure auth rate limits to prevent abuse
  - Set up custom SMTP for professional emails
  - Enable SSL enforcement and security features
  - Configure proper backups (PITR for production)
  - Load test the application
  - Generate new API keys for production (never reuse dev keys)
- See SETUP.md "Post-Deployment" section for complete guide

---

## Testing Checklist

Before marking any stage complete:

- [ ] All features work as documented
- [ ] Forms validate properly
- [ ] Error states display correctly
- [ ] API endpoints return correct responses
- [ ] Authentication/authorization works
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Database queries optimized
- [ ] Documentation updated
- [ ] User can complete full flow (browse → cart → checkout)

---

## Database Best Practices

1. **Always use RLS**: Row Level Security on all tables
2. **Use UUIDs**: For all primary keys
3. **Add timestamps**: created_at, updated_at on all tables
4. **Soft deletes**: Use deleted_at for critical data
5. **Index foreign keys**: Always index FK columns
6. **Validate constraints**: Use CHECK constraints in DB
7. **Audit trails**: Track who created/modified records

---

## Security Checklist

- [ ] Input validation (Zod schemas)
- [ ] Authentication on protected routes
- [ ] Authorization checks (role-based)
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (React escaping + CSP)
- [ ] CSRF protection (Next.js built-in)
- [ ] Rate limiting on API routes
- [ ] Environment variables for secrets
- [ ] HTTPS in production
- [ ] Secure headers configured

---

## Performance Guidelines

1. **Image optimization**: Use Next.js Image component
2. **Code splitting**: Dynamic imports for heavy components
3. **Caching**: TanStack Query for data caching
4. **Database**: Proper indexes on all queries
5. **API**: Pagination for list endpoints
6. **Bundle size**: Monitor with `next build`

---

## Debugging Tips

### Common Issues:

**"Supabase client not initialized"**
- Check environment variables
- Verify `NEXT_PUBLIC_` prefix for client vars
- Restart dev server

**"Database error"**
- Check RLS policies
- Verify user authentication
- Check migration status

**"Type errors"**
- Run `npm run type-check`
- Ensure types are imported
- Check for any vs proper types

**"Build fails"**
- Check all imports are correct
- Verify environment variables
- Run linter: `npm run lint`

---

## When to Ask for Help

Ask the user for clarification when:
- Stage requirements are ambiguous
- Business logic is unclear
- Multiple valid approaches exist
- External credentials are needed
- Destructive operations are required
- Moving to a new stage

---

## Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Quality checks
npm run lint             # Run ESLint
npm run type-check       # TypeScript check
npm run test             # Run tests

# Database
npm run db:migrate       # Run migrations
npm run db:reset         # Reset database
npm run db:seed          # Seed data (later stages)

# Deployment
vercel                   # Deploy to Vercel
vercel --prod            # Deploy to production
```

---

## Stage Completion Checklist

Before moving to next stage:

1. [ ] All features implemented per STAGE_TRACKING.md
2. [ ] All checklist items marked complete
3. [ ] Documentation updated
4. [ ] Tests passing
5. [ ] Manual testing completed
6. [ ] No critical bugs
7. [ ] Code reviewed (if applicable)
8. [ ] Deployed to staging
9. [ ] User acceptance obtained
10. [ ] STAGE_TRACKING.md updated with completion date

---

## Project-Specific Terminology

- **Kit/Bundle**: Pre-configured product sets (Stage 2)
- **Supply Request**: Teacher-initiated order request (Stage 8)
- **Purchase Order (PO)**: Offline payment tracking (Stage 8)
- **School Admin**: User who manages school account
- **Platform Admin**: Marketplace owner/operator (us)
- **B2C**: Business to Consumer (individual parents)
- **B2B**: Business to Business (schools)

---

## Quick Reference Links

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [TanStack Query](https://tanstack.com/query/latest)
- [Zustand](https://github.com/pmndrs/zustand)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zod](https://zod.dev)
- [Stripe Docs](https://stripe.com/docs)
- [Resend Docs](https://resend.com/docs)

---

## Communication Guidelines

### When Providing Updates:
- Be clear and concise
- Mention which stage/feature you're working on
- Note any blockers or questions
- Reference file paths with line numbers when relevant

### When Asking Questions:
- Be specific about what's unclear
- Provide context (which stage, feature, file)
- Suggest alternatives if appropriate

### When Reporting Issues:
- Describe the problem clearly
- Show error messages
- Mention steps to reproduce
- Suggest possible solutions

---

## Version Control

### Commit Messages:
Follow conventional commits:
```
feat(products): add product filtering
fix(cart): resolve quantity update issue
docs(api): update endpoint documentation
refactor(orders): simplify status management
test(auth): add login flow tests
```

### Branch Strategy:
- `main`: Production-ready code
- `develop`: Integration branch
- `feature/stage-X-description`: Feature branches
- `fix/description`: Bug fixes

---

## Final Notes

**Remember**: This is a staged project. Quality over speed. Test thoroughly. Document everything. Never skip stages.

**When in doubt**:
1. Check STAGE_TRACKING.md
2. Review PROJECT_DECISIONS.md
3. Ask the user

**Goal**: Build a high-quality, maintainable, scalable school supplies marketplace that serves both individual customers and educational institutions effectively.

---

**Last Updated**: 2025-10-31
**For questions about this guide**: Update this file and commit changes
