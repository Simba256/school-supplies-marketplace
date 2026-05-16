# AI Patterns — Reusable Code Templates

> Reference for the four most common file shapes in this codebase. Reach for these when starting a new file. Project-wide instructions live in the root `CLAUDE.md`.

---

## API Route

```typescript
// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = schema.parse(body)

    // business logic

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
        },
      },
      { status: 400 }
    )
  }
}
```

**Conventions**:
- Zod schema declared at module top
- `try/catch` wraps the handler body
- Always return `{ success, data?, error? }` shape (the `ApiResponse<T>` contract)
- Document the endpoint in `API_DOCUMENTATION.md`

---

## Component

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
      {/* implementation */}
    </Card>
  )
}
```

**Conventions**:
- Props interface declared right above the component
- Named export (not default)
- Lives under `components/features/[feature]/` for feature components, `components/ui/` for primitives, `components/layouts/` for layouts

---

## Custom Hook (TanStack Query)

```typescript
// src/hooks/useCart.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cartApi } from '@/lib/api/cart'

export function useCart() {
  const qc = useQueryClient()

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
  })

  const addItem = useMutation({
    mutationFn: cartApi.addItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })

  return { cart, addItem }
}
```

**Conventions**:
- One hook per resource
- `useQuery` for reads, `useMutation` for writes
- Invalidate the relevant query key in `onSuccess`
- Network calls go through `src/lib/api/*`, never inline `fetch` in the hook

---

## Zustand Store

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
  addItem: (item) =>
    set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
}))
```

**Conventions**:
- File suffix `.store.ts`
- Hook name `useXxxStore`
- Interface declared above the `create` call
- Reserve Zustand for true client-only state (cart, UI mode, drafts). Server state belongs in TanStack Query.

---

## Database changes

When adding or modifying a table:

1. New migration in `supabase/migrations/` named `{stage}_{number}_{description}.sql`
2. Include RLS policies in the same migration — tables without RLS are not allowed to ship
3. Add indexes on FK columns and any field used in `WHERE` / `ORDER BY` on hot paths
4. Use UUIDs for primary keys
5. Always add `created_at` + `updated_at` (default `now()`)
6. Soft-delete sensitive data with `deleted_at` instead of hard delete
7. Update `DATABASE_SCHEMA.md` to match
8. Add/update TypeScript types under `src/types/`

---

## API endpoint changes

1. Create the route handler under `src/app/api/`
2. Zod schema for inputs
3. Authentication check (use the helper from `src/lib/supabase/server.ts`)
4. Authorization check (role-based, where relevant)
5. Standard `ApiResponse<T>` shape on success and failure
6. Document in `API_DOCUMENTATION.md`

---

## Stage 4 production-readiness checklist

Before launching the payment-enabled stage:

- RLS on every table (verify each one)
- Auth rate limits configured in Supabase dashboard
- Custom SMTP set up for transactional emails (Resend domain verified)
- SSL enforcement enabled
- PITR backups enabled
- Load test run + results captured in `STAGE_TRACKING.md`
- Generate a fresh set of production API keys — do not reuse dev keys
- Walk `SETUP.md` post-deployment section end to end

---

## Useful commands

```bash
npm run dev          # dev server
npm run build        # production build
npm run lint         # ESLint
npm run type-check   # tsc --noEmit
npm run db:migrate   # run migrations
npm run db:reset     # reset local DB
npm run db:seed      # seed (later stages)
vercel               # preview deploy
vercel --prod        # production deploy
```
