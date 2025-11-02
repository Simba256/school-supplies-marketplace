# Technical Architecture & Development Guidelines
## School Supplies Marketplace

---

## 1. Core Architecture Principles

### 1.1 Scalability First
```typescript
// ❌ Bad: Tightly coupled, hard to scale
const OrderPage = () => {
  const { data } = await fetch('/api/orders')
  const schoolData = await fetch('/api/schools')
  const inventory = await fetch('/api/inventory')
  // Everything in one component
}

// ✅ Good: Modular, composable
const OrderPage = () => {
  return (
    <OrderProvider>
      <OrderList />
      <OrderFilters />
    </OrderProvider>
  )
}
```

### 1.2 Database Design Principles
- **Design for relationships from Day 1** - Even if not immediately used
- **Use UUIDs** for all primary keys - Enables easy data migration
- **Soft deletes** for critical data - Add `deleted_at` timestamp
- **Audit trails** - Add `created_by`, `updated_by` fields
- **Version control** for schema - Use migrations, never manual changes

### 1.3 API Design Standards
```typescript
// Consistent API structure
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  pagination?: {
    page: number
    limit: number
    total: number
  }
}

// RESTful endpoints with consistent naming
/api/v1/products          // GET, POST
/api/v1/products/:id      // GET, PATCH, DELETE
/api/v1/products/:id/inventory  // Nested resources
```

---

## 2. Project Structure & Organization

### 2.1 Folder Structure
```
src/
├── app/                    # Next.js app router
│   ├── (public)/          # Public routes (no auth)
│   ├── (protected)/       # Auth required routes
│   ├── (admin)/          # Admin only routes
│   └── api/              # API routes
├── components/
│   ├── ui/               # Base UI components (shadcn)
│   ├── features/         # Feature-specific components
│   │   ├── products/
│   │   ├── cart/
│   │   └── orders/
│   └── layouts/          # Layout components
├── lib/
│   ├── api/             # API client functions
│   ├── db/              # Database queries
│   ├── auth/            # Authentication utilities
│   └── utils/           # Helper functions
├── hooks/                # Custom React hooks
├── stores/              # Zustand stores
├── types/               # TypeScript types
├── services/            # Business logic layer
└── config/              # Configuration files
```

### 2.2 Feature-Based Organization
```
features/
├── products/
│   ├── components/      # Product-specific components
│   ├── hooks/          # Product-specific hooks
│   ├── services/       # Product business logic
│   ├── types/          # Product types
│   └── utils/          # Product utilities
```

---

## 3. Database Best Practices

### 3.1 Schema Evolution Strategy
```sql
-- Always add new columns as nullable first
ALTER TABLE products ADD COLUMN new_field TEXT;

-- Backfill data in batches
UPDATE products SET new_field = 'default' WHERE new_field IS NULL;

-- Then add constraints
ALTER TABLE products ALTER COLUMN new_field SET NOT NULL;
```

### 3.2 Indexing Strategy
```sql
-- Index foreign keys
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- Index commonly queried fields
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_active ON products(category_id, is_active);

-- Index for search
CREATE INDEX idx_products_search ON products USING gin(
  to_tsvector('english', name || ' ' || coalesce(description, ''))
);
```

### 3.3 Data Integrity Rules
```sql
-- Use database constraints, not just application logic
ALTER TABLE order_items 
  ADD CONSTRAINT positive_quantity 
  CHECK (quantity > 0);

ALTER TABLE products 
  ADD CONSTRAINT positive_price 
  CHECK (price >= 0);

-- Enforce business rules at DB level
ALTER TABLE orders 
  ADD CONSTRAINT valid_status_transition 
  CHECK (
    (status = 'pending' AND previous_status IS NULL) OR
    (status = 'processing' AND previous_status = 'pending') OR
    -- etc
  );
```

---

## 4. State Management Architecture

### 4.1 Client State Strategy
```typescript
// Zustand store with TypeScript
interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
  total: number
}

// Separate stores by domain
- authStore (user session, profile)
- cartStore (shopping cart)
- uiStore (modals, sidebars, themes)
```

### 4.2 Server State Strategy
```typescript
// TanStack Query for server state
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 10, // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
})

// Consistent query key structure
const queryKeys = {
  products: ['products'] as const,
  product: (id: string) => ['products', id] as const,
  orders: ['orders'] as const,
  order: (id: string) => ['orders', id] as const,
}
```

---

## 5. Authentication & Authorization

### 5.1 Role-Based Access Control (RBAC)
```typescript
// Define permissions clearly
enum Permission {
  // Products
  PRODUCT_VIEW = 'product:view',
  PRODUCT_CREATE = 'product:create',
  PRODUCT_UPDATE = 'product:update',
  PRODUCT_DELETE = 'product:delete',
  
  // Orders
  ORDER_VIEW_OWN = 'order:view:own',
  ORDER_VIEW_ALL = 'order:view:all',
  
  // Schools
  SCHOOL_MANAGE = 'school:manage',
  SCHOOL_APPROVE = 'school:approve',
}

// Role definitions
const ROLES = {
  customer: [Permission.PRODUCT_VIEW, Permission.ORDER_VIEW_OWN],
  admin: Object.values(Permission), // All permissions
  school_admin: [...],
  teacher: [...],
}
```

### 5.2 Middleware Pattern
```typescript
// Middleware for route protection
export function withAuth(handler: NextApiHandler, requiredPermission?: Permission) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const session = await getSession(req)
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    
    if (requiredPermission && !hasPermission(session.user, requiredPermission)) {
      return res.status(403).json({ error: 'Forbidden' })
    }
    
    return handler(req, res)
  }
}
```

---

## 6. Testing Strategy

### 6.1 Testing Layers
```typescript
// 1. Unit Tests (Jest)
describe('calculateOrderTotal', () => {
  it('should calculate total with tax', () => {
    const items = [{ price: 10, quantity: 2 }]
    expect(calculateTotal(items, 0.1)).toBe(22)
  })
})

// 2. Integration Tests (with test database)
describe('Order API', () => {
  it('should create order and deduct inventory', async () => {
    const response = await request(app)
      .post('/api/orders')
      .send(orderData)
    expect(response.status).toBe(201)
    // Check inventory was deducted
  })
})

// 3. E2E Tests (Playwright)
test('complete purchase flow', async ({ page }) => {
  await page.goto('/products')
  await page.click('[data-testid="add-to-cart"]')
  await page.goto('/checkout')
  // ... complete flow
})
```

### 6.2 Test Data Management
```typescript
// Seed data for consistent testing
const seedDatabase = async () => {
  await db.insert(users).values(testUsers)
  await db.insert(products).values(testProducts)
}

// Factory pattern for test data
const createTestUser = (overrides = {}) => ({
  id: faker.datatype.uuid(),
  email: faker.internet.email(),
  name: faker.name.fullName(),
  ...overrides,
})
```

---

## 7. Error Handling & Logging

### 7.1 Centralized Error Handling
```typescript
// Custom error classes
class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public isOperational = true
  ) {
    super(message)
  }
}

class ValidationError extends AppError {
  constructor(message: string, public fields?: Record<string, string>) {
    super(400, 'VALIDATION_ERROR', message)
  }
}

// Global error handler
export const errorHandler = (error: Error, req: Request, res: Response) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
      }
    })
  }
  
  // Log unexpected errors
  logger.error('Unexpected error', { error, request: req.url })
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
    }
  })
}
```

### 7.2 Structured Logging
```typescript
// Use structured logging (Winston, Pino)
const logger = winston.createLogger({
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
})

// Log with context
logger.info('Order created', {
  orderId: order.id,
  userId: user.id,
  amount: order.total,
  timestamp: new Date().toISOString(),
})
```

---

## 8. Performance Optimization

### 8.1 Database Optimization
```typescript
// Use database views for complex queries
CREATE VIEW order_summary AS
SELECT 
  o.id,
  o.user_id,
  o.total,
  COUNT(oi.id) as item_count,
  u.email as user_email
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
JOIN users u ON o.user_id = u.id
GROUP BY o.id, o.user_id, o.total, u.email;

// Batch operations
const batchInsert = async (items: Product[]) => {
  const BATCH_SIZE = 100
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE)
    await db.insert(products).values(batch)
  }
}
```

### 8.2 Caching Strategy
```typescript
// Multi-level caching
// 1. Browser cache (React Query)
// 2. CDN cache (for static assets)
// 3. Redis cache (for session data)
// 4. Database query cache

// Redis caching example
const getCachedProducts = async () => {
  const cached = await redis.get('products:all')
  if (cached) return JSON.parse(cached)
  
  const products = await db.select().from(productsTable)
  await redis.setex('products:all', 3600, JSON.stringify(products))
  return products
}
```

---

## 9. Security Best Practices

### 9.1 Input Validation
```typescript
// Zod schemas for validation
const productSchema = z.object({
  name: z.string().min(1).max(255),
  price: z.number().positive(),
  sku: z.string().regex(/^[A-Z0-9-]+$/),
  description: z.string().max(5000).optional(),
})

// Validate at API boundary
export async function POST(req: Request) {
  const body = await req.json()
  const validated = productSchema.parse(body) // Throws if invalid
  // Process validated data
}
```

### 9.2 SQL Injection Prevention
```typescript
// ❌ Never do this
const query = `SELECT * FROM users WHERE email = '${userInput}'`

// ✅ Always use parameterized queries
const user = await db
  .select()
  .from(users)
  .where(eq(users.email, userInput))
```

### 9.3 Rate Limiting
```typescript
// API rate limiting
const rateLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests',
})

// Different limits for different endpoints
const authLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5, // Only 5 login attempts per 15 minutes
})
```

---

## 10. Development Workflow

### 10.1 Git Branch Strategy
```bash
main
├── develop
│   ├── feature/stage-1-marketplace
│   ├── feature/stage-2-inventory
│   └── fix/cart-calculation
└── release/v1.0.0
```

### 10.2 Commit Convention
```bash
# Conventional Commits
feat(products): add bulk import functionality
fix(cart): resolve quantity update issue
docs(api): update endpoint documentation
refactor(orders): simplify status management
test(auth): add role-based access tests
```

### 10.3 Code Review Checklist
- [ ] Types are properly defined
- [ ] Error handling is implemented
- [ ] Database queries are optimized
- [ ] Security considerations addressed
- [ ] Tests are included
- [ ] Documentation updated
- [ ] Performance impact considered

---

## 11. Monitoring & Observability

### 11.1 Application Monitoring
```typescript
// Track key metrics
- Response time
- Error rate
- Database query performance
- API endpoint usage
- User activity patterns

// Sentry for error tracking
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
})
```

### 11.2 Business Metrics
```typescript
// Track business KPIs
interface Metrics {
  dailyActiveUsers: number
  averageOrderValue: number
  cartAbandonmentRate: number
  schoolAdoptionRate: number
  inventoryTurnover: number
}
```

---

## 12. Deployment Strategy

### 12.1 Environment Management
```typescript
// Environment-specific configs
environments/
├── .env.development
├── .env.staging
├── .env.production

// Feature flags for gradual rollout
const features = {
  bulkOrders: process.env.FEATURE_BULK_ORDERS === 'true',
  schoolPortal: process.env.FEATURE_SCHOOL_PORTAL === 'true',
}
```

### 12.2 CI/CD Pipeline
```yaml
# GitHub Actions example
- Run tests
- Type checking
- Lint code
- Build application
- Run migrations
- Deploy to staging
- Run E2E tests
- Deploy to production
```

---

## Key Takeaways

1. **Design for change** - Assume requirements will evolve
2. **Consistency is key** - Follow patterns religiously
3. **Document decisions** - Future you will thank current you
4. **Test early and often** - Bugs are cheaper to fix early
5. **Monitor everything** - You can't improve what you don't measure
6. **Security by default** - It's harder to add security later
7. **Performance matters** - But don't optimize prematurely

Ready to start implementing Stage 1 with these guidelines in mind?