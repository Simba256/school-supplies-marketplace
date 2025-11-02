# Stage 1: Complete Marketplace Implementation Plan

**Status**: 🟡 In Progress (60% complete)
**Timeline**: 2 weeks (14 days)
**Design Style**: Functional Minimalism
**Last Updated**: 2025-11-01 18:00

---

## Overview

Build a fully functional basic e-commerce marketplace with clean, professional UI using shadcn/ui defaults. Complete implementation of authentication, product catalog, shopping cart, checkout, admin panel, and email notifications.

---

## Phase 1: UI Foundation & Design System (Days 1-2) ✅ COMPLETED

### 1.1 shadcn/ui Setup ✅
- ✅ Initialize shadcn/ui with default configuration
- ✅ Install core components: Button, Input, Card, Dialog, Form, Select, Textarea, Badge, Separator, Skeleton, Table, Dropdown Menu, Toast
- ✅ Configure Tailwind with functional color scheme (neutral grays + blue accent)
- ✅ Set up typography scale and spacing

### 1.2 Base Layout Components ✅
- ✅ **RootLayout**: Global styles, font configuration, Toaster provider
- ✅ **Header**: Logo, navigation menu, auth status, cart icon with count
- ✅ **Footer**: Links, copyright info
- ✅ **Container**: Max-width wrapper for content
- ✅ **Navigation**: Desktop nav + mobile hamburger menu

### 1.3 Reusable Components ✅
- ✅ LoadingSpinner, EmptyState, ErrorMessage components
- ✅ PageHeader component for consistent page titles
- ✅ Breadcrumbs component for navigation

---

## Phase 2: Authentication System (Days 2-3) ✅ COMPLETED

### 2.1 Auth Pages & Components ✅
- ✅ `/auth/login` - Login form with email/password + admin redirect
- ✅ `/auth/register` - Registration form with validation
- ✅ `/auth/forgot-password` - Password reset request
- ✅ `/auth/reset-password` - New password form
- ✅ `/auth/verify-email` - Email verification reminder
- ✅ UserMenu dropdown in Header (profile, orders, logout)
- ✅ `/admin` - Basic admin dashboard

### 2.2 Auth Logic & Middleware ✅
- ✅ Supabase Auth integration with SSR
- ✅ Auth context/hooks for user state (`useAuth`)
- ✅ Protected route middleware with email verification check
- ✅ Redirect logic (admins → /admin, users → /)
- ✅ Session management with cookies

### 2.3 User Profile ✅
- ✅ `/profile` - View/edit user info
- ✅ `/test-db` - Database connection test page (debugging)
- ✅ Form validation with Zod
- ✅ User profile hook (`useUserProfile`)
- ✅ Database trigger for automatic profile creation

---

## Phase 3: Product Catalog (Days 4-6) ✅ COMPLETED

### 3.1 API Endpoints ✅
- ✅ `GET /api/categories` - List all categories
- ✅ `GET /api/categories/[id]` - Single category with products
- ✅ `POST /api/categories` - Create category (admin only)
- ✅ `PUT /api/categories/[id]` - Update category (admin only)
- ✅ `DELETE /api/categories/[id]` - Soft delete (admin only)
- ✅ `GET /api/products` - List products (with filters, search, pagination)
- ✅ `GET /api/products/[id]` - Product details
- ✅ `POST /api/products` - Create product (admin only)
- ✅ `PUT /api/products/[id]` - Update product (admin only)
- ✅ `DELETE /api/products/[id]` - Soft delete (admin only)

### 3.2 Customer-Facing Pages ✅
- ✅ `/` - Homepage with featured products and categories sections
- ✅ `/products` - Product catalog with category filter badges and search
- ✅ `/products?category=slug` - Category filtering via query params (stays on same page)
- ✅ `/products/[slug]` - Product detail page with full product information
- ✅ Search functionality in header (desktop and mobile)

### 3.3 Admin Pages ✅
- ✅ `/admin/products` - Product list with table view and images
- ✅ `/admin/products/new` - Create product form with image upload
- ✅ `/admin/products/[id]/edit` - Edit product form
- ✅ `/admin/categories` - Category management with dialog-based interface
- ✅ Image upload to Supabase Storage with validation

### 3.4 Data Fetching & Features ✅
- ✅ Server Components for data fetching (Next.js 15)
- ✅ Product filtering (by category, search query)
- ✅ Image optimization with Next.js Image component
- ✅ Auto-generated slug from product name
- ✅ Auto-generated SKU from slug
- ✅ Simplified product form (price, name, description, category, image)
- ✅ Empty states for no products/categories

---

## Phase 4: Shopping Cart (Days 6-7) ✅ COMPLETED

### 4.1 Cart State Management ✅
- ✅ Zustand store for cart state with localStorage persistence
- ✅ Cart actions: add, remove, update quantity, clear
- ✅ Cart count badge in header with live updates
- ✅ Persist cart to localStorage (guest users)
- ✅ Sync with database (authenticated users)
- ✅ Guest session support with cookie-based cart ID

### 4.2 Cart API Endpoints ✅
- ✅ `GET /api/cart` - Get user's cart with items
- ✅ `POST /api/cart/items` - Add item to cart
- ✅ `PUT /api/cart/items/[id]` - Update quantity
- ✅ `DELETE /api/cart/items/[id]` - Remove item
- ✅ Session management for guest users
- ✅ Price snapshot at time of adding to cart

### 4.3 Cart UI ✅
- ✅ Cart drawer (slide-in from right) with smooth animations
- ✅ Cart page (`/cart`) with full item list and summary
- ✅ Quantity controls (+/- buttons) with loading states
- ✅ Remove item functionality with confirmation
- ✅ Cart summary (subtotal, shipping, tax estimate, total)
- ✅ Empty cart state with call-to-action
- ✅ Add to cart button on product pages with quantity selector
- ✅ Toast notifications for cart actions
- ✅ Responsive design (mobile, tablet, desktop)

---

## Phase 5: Checkout & Orders (Days 7-9)

### 5.1 Address Management
- `GET /api/addresses` - List user addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/[id]` - Update address
- `DELETE /api/addresses/[id]` - Delete address
- Address form with validation

### 5.2 Checkout Flow
- `/checkout` - Multi-step checkout page
  - Step 1: Shipping address (select saved or add new)
  - Step 2: Order review (items, addresses, totals)
  - Step 3: Order confirmation (no payment in Stage 1)
- Create order on confirmation
- Clear cart after order creation

### 5.3 Orders API & Pages
- `POST /api/orders` - Create order
- `GET /api/orders` - List user's orders
- `GET /api/orders/[id]` - Order details
- `/orders` - "My Orders" page with order history
- `/orders/[id]` - Order detail page with items, status, addresses
- Order confirmation page with order number

---

## Phase 6: Admin Panel (Days 9-11)

### 6.1 Admin Layout & Navigation
- `/admin` - Dashboard with stats (total orders, products, revenue)
- Admin-only route protection (check user role)
- Admin sidebar navigation
- Stats cards with key metrics

### 6.2 Product Management
- `/admin/products` - Product list table with search, filters
- `/admin/products/new` - Create product form
- `/admin/products/[id]/edit` - Edit product form
- Image upload to Supabase Storage
- Bulk actions (delete multiple)
- Category assignment

### 6.3 Category Management
- `/admin/categories` - Category list with hierarchy
- `/admin/categories/new` - Create category
- `/admin/categories/[id]/edit` - Edit category
- Drag-and-drop reordering (optional)

### 6.4 Order Management
- `/admin/orders` - Order list table with filters (status, date)
- `/admin/orders/[id]` - Order detail view
- Update order status
- View customer info and order items

### 6.5 Role-Based Access Control
- Middleware to check admin role
- Redirect non-admins attempting admin access
- RLS policies already in place in database

---

## Phase 7: Email Notifications (Days 11-12)

### 7.1 Resend Setup
- Configure Resend API key
- Create email utility functions
- Email templates with React Email (or simple HTML)

### 7.2 Email Templates
- Welcome email (on registration)
- Order confirmation email (with order details, items)
- Password reset email

### 7.3 Email Triggers
- Send welcome email on successful registration
- Send order confirmation after order creation
- Send password reset link

---

## Phase 8: Polish & Testing (Days 12-14)

### 8.1 Error Handling & Validation
- Error boundaries for React components
- API error handling with proper status codes
- Form validation with user-friendly messages
- Toast notifications for actions (added to cart, order placed, etc.)

### 8.2 Loading & Empty States
- Skeleton loaders for all data fetching
- Empty states for: no products, empty cart, no orders
- Loading spinners for form submissions

### 8.3 Responsive Design
- Mobile-first approach with Tailwind breakpoints
- Test all pages on mobile, tablet, desktop
- Hamburger menu for mobile navigation
- Touch-friendly cart controls

### 8.4 Performance Optimization
- Image optimization (WebP, proper sizing)
- Code splitting (dynamic imports where needed)
- Database query optimization
- Enable React Server Components where applicable

### 8.5 Testing & QA
- Manual testing of all user flows
- Test authentication flows
- Test cart with guest and logged-in users
- Test checkout process end-to-end
- Test admin CRUD operations
- Cross-browser testing

---

## Implementation Order & Dependencies

### Week 1
1. **Days 1-2**: UI Foundation (enables all other UI work)
2. **Days 2-3**: Authentication (needed for protected routes)
3. **Days 4-6**: Product Catalog (core functionality)

### Week 2
4. **Days 6-7**: Shopping Cart (depends on products)
5. **Days 7-9**: Checkout & Orders (depends on cart)
6. **Days 9-11**: Admin Panel (parallel to checkout)
7. **Days 11-12**: Email Notifications (final integration)
8. **Days 12-14**: Polish & Testing (final pass)

---

## Design System Specifications

### Colors (Functional Minimalism)
- **Primary**: Blue-600 (shadcn/ui default)
- **Neutrals**: Gray scale (50-950)
- **Success**: Green-600
- **Error**: Red-600
- **Warning**: Yellow-600

### Typography
- **Headings**: Font-bold, clear hierarchy (text-3xl, text-2xl, text-xl)
- **Body**: Font-normal, comfortable line-height
- **Small**: text-sm for secondary info

### Components Style
- Use shadcn/ui defaults (subtle shadows, rounded corners)
- Consistent spacing (p-4, p-6, gap-4)
- Clear visual hierarchy without being flashy
- Focus on usability and clarity

### Spacing & Layout
- **Container max-width**: 1280px (max-w-7xl)
- **Section padding**: py-12 (desktop), py-8 (mobile)
- **Card padding**: p-6
- **Grid gaps**: gap-6 (desktop), gap-4 (mobile)

---

## Technical Standards

### Forms
- Use React Hook Form + Zod for all forms
- Consistent validation messages
- Loading states on submit buttons
- Clear error messages inline with fields

### State Management
- **Zustand**: Cart state, UI preferences
- **TanStack Query**: Server state (products, orders, categories)
- **React Context**: Auth state (user session)

### API Patterns
- Consistent response format:
  ```typescript
  {
    success: boolean
    data?: T
    error?: { code: string, message: string, details?: any }
    pagination?: { page, limit, total, totalPages }
  }
  ```
- Input validation with Zod on all endpoints
- Proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)
- Rate limiting on sensitive endpoints

### Security
- Input validation on client AND server
- RLS policies on all database tables
- Role-based access control for admin routes
- CSRF protection (Next.js default)
- Environment variables for secrets

### File Organization
```
src/
├── app/
│   ├── (public)/          # Public routes (no auth required)
│   │   ├── page.tsx       # Homepage
│   │   ├── products/      # Product catalog
│   │   ├── categories/    # Category pages
│   │   └── auth/          # Login, register, etc.
│   ├── (protected)/       # Auth required routes
│   │   ├── profile/       # User profile
│   │   ├── orders/        # Order history
│   │   ├── cart/          # Shopping cart
│   │   └── checkout/      # Checkout flow
│   ├── (admin)/          # Admin only routes
│   │   └── admin/         # Admin panel
│   └── api/              # API routes
├── components/
│   ├── ui/               # shadcn/ui base components
│   ├── layout/           # Header, Footer, Container
│   └── features/         # Feature-specific components
│       ├── products/     # ProductCard, ProductGrid, etc.
│       ├── cart/         # CartItem, CartSummary, etc.
│       ├── orders/       # OrderCard, OrderStatus, etc.
│       └── auth/         # LoginForm, RegisterForm, etc.
├── lib/
│   ├── supabase/         # Supabase clients
│   ├── api/             # API client functions
│   ├── validations/     # Zod schemas
│   └── utils/           # Helper functions
├── hooks/               # Custom React hooks
├── stores/             # Zustand stores
└── types/              # TypeScript types
```

### Import Aliases
Use `@/` for all imports:
```typescript
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/use-cart'
import { supabase } from '@/lib/supabase/client'
```

---

## Success Criteria

Stage 1 is complete when:

- ✅ Users can register, login, and manage profiles
- ✅ Browse products by category with search and filters
- ✅ Add products to cart (guest and authenticated)
- ✅ Complete checkout and place orders
- ✅ View order history
- ✅ Admins can manage products, categories, and orders
- ✅ Email notifications sent for key events
- ✅ Responsive on all devices
- ✅ Clean, professional UI with functional minimalism
- ✅ All features tested and working
- ✅ No console errors or warnings
- ✅ Performance: First Contentful Paint < 2s
- ✅ Accessibility: keyboard navigation works
- ✅ Documentation updated in STAGE_TRACKING.md

---

## Deliverables

1. **Functional Application**
   - All features working end-to-end
   - Deployed to staging environment (Vercel)

2. **Documentation**
   - Update STAGE_TRACKING.md with 100% completion
   - Update API_DOCUMENTATION.md with all endpoints
   - Add setup instructions for new developers

3. **Code Quality**
   - No TypeScript errors
   - ESLint passing
   - Consistent code style
   - Comments on complex logic

4. **Test Results**
   - Manual test checklist completed
   - All user flows tested
   - Cross-browser compatibility verified

---

## Risk Mitigation

### Potential Blockers
1. **Supabase Storage**: Image uploads might need cors configuration
   - Solution: Configure cors in Supabase dashboard early

2. **Cart Merge Logic**: Complex when merging guest cart with user cart
   - Solution: Handle conflicts (prefer higher quantity, notify user)

3. **Email Deliverability**: Resend emails might go to spam
   - Solution: Use verified domain, proper SPF/DKIM records

4. **Mobile UI**: Complex tables difficult on small screens
   - Solution: Use card layouts on mobile, tables on desktop

### Dependencies
- Supabase project must remain accessible
- Resend API key valid and within quota
- Vercel deployment configured

---

## Progress Tracking

Current progress will be tracked in `/docs/STAGE_TRACKING.md`

**Completed**: 60%
- ✅ Project setup
- ✅ Database schema
- ✅ Supabase configuration
- ✅ Phase 1: UI Foundation & Design System
- ✅ Phase 2: Authentication System
- ✅ Phase 3: Product Catalog
- ✅ Phase 4: Shopping Cart

**In Progress**: 0%
- 🟡 Phase 5: Checkout & Orders (next)

**Remaining**: 40%
- ⬜ Checkout & Orders
- ⬜ Admin Panel (partial - products/categories complete, orders pending)
- ⬜ Email Notifications
- ⬜ Polish & Testing

---

## Completed Phases

### ✅ Phase 1: UI Foundation & Design System (Completed 2025-11-01)
- shadcn/ui initialized with functional minimalism design
- Base layout components (Header, Footer, Container)
- Reusable utility components (LoadingSpinner, PageHeader, etc.)
- Homepage created with hero section and features

### ✅ Phase 2: Authentication System (Completed 2025-11-01)
- Complete auth flow: login, register, password reset, email verification
- User profile management with role-based redirect
- Admin dashboard created at `/admin`
- Database trigger for automatic profile creation
- Middleware protection for authenticated routes
- RLS policies fixed for proper user/admin access

### ✅ Phase 3: Product Catalog (Completed 2025-11-01)
- Complete CRUD API endpoints for products and categories
- Customer-facing pages: homepage, products catalog, product detail
- Category filtering via query params (no separate category pages)
- Admin pages: product management, category management
- Search functionality in header (desktop and mobile)
- Image upload to Supabase Storage with validation
- Simplified product form (removed complex pricing fields, auto-generated SKU)
- Auto-generated slug from name, SKU from slug
- Server Components for optimal data fetching
- Active category highlighting in filter badges
- Empty states and responsive design
- Fixed PageHeader component issues in admin pages

### ✅ Phase 4: Shopping Cart (Completed 2025-11-01)
- Zustand store with localStorage persistence for client-side state
- Complete cart API endpoints (GET, POST, PUT, DELETE)
- Guest cart support with session cookie management
- Authenticated user cart synced with database
- Cart drawer component with smooth slide-in animation
- Full cart page with item management and summary
- Add to cart button with quantity selector on product pages
- Real-time cart count badge in header
- Quantity controls with +/- buttons and remove functionality
- Cart summary with subtotal, shipping, tax, and total
- Empty cart states with call-to-action
- Toast notifications for all cart actions
- Price snapshot at time of adding (protects against price changes)
- Responsive design across all devices
- Loading states for all async operations

## Next Steps

**Phase 5: Checkout & Orders (Days 7-9)**

This is the next major phase to implement. Key tasks:

1. **Address Management**:
   - API endpoints for address CRUD operations
   - Address form with validation
   - Save multiple addresses (shipping/billing)
   - Mark default address functionality

2. **Checkout Flow**:
   - Multi-step checkout page (`/checkout`)
   - Step 1: Shipping address (select saved or add new)
   - Step 2: Order review (items, addresses, totals)
   - Step 3: Order confirmation (display order number)
   - No payment integration in Stage 1 (just capture order)
   - Clear cart after successful order creation

3. **Orders System**:
   - `POST /api/orders` - Create order from cart
   - `GET /api/orders` - List user's orders
   - `GET /api/orders/[id]` - Get order details
   - `/orders` - Order history page
   - `/orders/[id]` - Order detail page with status tracking
   - Order confirmation page after checkout

4. **Key Features**:
   - Generate unique order numbers
   - Store order snapshots (items, prices, addresses)
   - Order status tracking (pending, processing, completed, cancelled)
   - Customer order history with filtering
   - Order details with itemized list

5. **Database Verification**:
   - Verify `orders`, `order_items`, and `addresses` tables exist
   - Check RLS policies for all tables
   - Ensure proper indexes on foreign keys

**Ready to begin Phase 5!**
