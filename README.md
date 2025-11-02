# School Supplies Marketplace

A comprehensive e-commerce platform for school supplies serving both individual customers (B2C) and educational institutions (B2B).

## Project Overview

School Supplies Marketplace is a full-stack web application that simplifies the process of purchasing school supplies for parents, teachers, and school administrators. The platform features grade-specific product bundles, inventory management, order tracking with barcode/QR systems, and multi-level approval workflows for bulk school orders.

### Key Features

#### For Parents (B2C)
- Browse products by category and grade level
- Pre-configured supply kits/bundles
- Shopping cart and checkout
- Order tracking with real-time updates
- Email/SMS notifications

#### For Schools & Teachers (B2B)
- School registration and verification
- Teacher dashrooms and classroom management
- Bulk ordering with approval workflows
- Purchase order (PO) support
- Offline payment options (checks, bank transfers)
- Special pricing for educational institutions

#### For Administrators
- Product and inventory management
- Order fulfillment with barcode scanning
- Analytics and reporting dashboard
- School approval management
- Multi-level user role management

## Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**:
  - Zustand (client state - cart, UI)
  - TanStack Query (server state)
- **Forms**: React Hook Form + Zod validation

### Backend
- **API**: Next.js API Routes
- **Database**: PostgreSQL (Supabase)
- **Authentication**: Supabase Auth
- **File Storage**: Supabase Storage
- **Email**: Resend

### DevOps
- **Hosting**: Vercel
- **Database**: Supabase Cloud
- **Version Control**: Git
- **CI/CD**: GitHub Actions (via Vercel)

## Project Structure

```
school-supplies-marketplace/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── (public)/          # Public routes (no auth)
│   │   ├── (protected)/       # Auth required routes
│   │   ├── (admin)/          # Admin only routes
│   │   └── api/              # API routes
│   ├── components/
│   │   ├── ui/               # shadcn base components
│   │   ├── features/         # Feature-specific components
│   │   └── layouts/          # Layout components
│   ├── lib/
│   │   ├── supabase/         # Supabase client & utilities
│   │   ├── api/             # API client functions
│   │   └── utils/           # Helper functions
│   ├── hooks/                # Custom React hooks
│   ├── stores/              # Zustand stores
│   ├── types/               # TypeScript types
│   └── config/              # Configuration files
├── docs/                     # Documentation
├── supabase/
│   ├── migrations/          # Database migrations
│   └── seed.sql            # Seed data
└── public/                  # Static assets
```

## Development Stages

This project is being built in 10 progressive stages, with each stage producing a fully functional system:

1. **Stage 1**: Basic Marketplace Foundation (2 weeks) - 🟡 In Progress (15% complete)
2. **Stage 2**: Kits/Bundles System (1 week)
3. **Stage 3**: Inventory Management (1.5 weeks)
4. **Stage 4**: Payment Integration (1 week)
5. **Stage 5**: Order Tracking & Barcode System (2 weeks)
6. **Stage 6**: School Registration & Structure (2 weeks)
7. **Stage 7**: Classroom Management (1.5 weeks)
8. **Stage 8**: Bulk Order Workflow (2 weeks)
9. **Stage 9**: Analytics & Reporting (1 week)
10. **Stage 10**: Advanced Features (2 weeks)

See [STAGE_TRACKING.md](./docs/STAGE_TRACKING.md) for detailed progress.

## Quick Start

### Prerequisites
- Node.js 18+
- npm or pnpm
- Supabase account
- Resend account (for emails)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd school-supplies-marketplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase and Resend credentials (see [SETUP.md](./docs/SETUP.md))

4. **Run database migrations**

   Go to Supabase Dashboard → SQL Editor and run the migrations in order:
   - `supabase/migrations/stage1_001_initial_schema.sql`
   - `supabase/migrations/stage1_002_fix_rls_policies.sql`
   - `supabase/migrations/stage1_003_create_admin_user.sql`
   - `supabase/migrations/stage1_004_seed_products.sql`
   - `supabase/migrations/stage1_005_seed_more_products.sql`
   - `supabase/migrations/stage1_006_add_about_page_content.sql`
   - `supabase/migrations/stage1_007_product_images_storage_setup.sql`
   - `supabase/migrations/stage1_008_add_grade_level_to_products.sql`
   - `supabase/migrations/stage1_009_add_product_category_views.sql`
   - `supabase/migrations/stage1_010_fix_order_items_rls.sql`
   - `supabase/migrations/stage1_011_fix_order_number_generation.sql`

   See [SETUP.md](./docs/SETUP.md) for detailed instructions.

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## Documentation

- [SETUP.md](./docs/SETUP.md) - Detailed setup and configuration guide
- [DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) - Database schema and relationships
- [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) - API endpoints reference
- [Business_Plan.md](./docs/Business_Plan.md) - Complete business and development plan
- [Technical_Guidelines.md](./docs/Technical_Guidelines.md) - Architecture and coding standards
- [STAGE_TRACKING.md](./docs/STAGE_TRACKING.md) - Development stage progress tracker
- [CLAUDE.md](./docs/CLAUDE.md) - AI assistant guidelines
- [PROJECT_DECISIONS.md](./docs/PROJECT_DECISIONS.md) - Technical decisions log

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
npm run test         # Run tests
npm run db:migrate   # Run database migrations
npm run db:reset     # Reset database
```

## Environment Variables

See `.env.example` for all required environment variables. Key variables include:

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase publishable API key (client-safe)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase secret API key (server-side only)
- `RESEND_API_KEY` - Resend API key for emails
- `NEXT_PUBLIC_APP_URL` - Your application URL

## Contributing

This is a staged development project. Please follow these guidelines:

1. Follow the coding standards in [Technical_Guidelines.md](./docs/Technical_Guidelines.md)
2. Write tests for new features
3. Update documentation as needed
4. Use conventional commits format
5. Test thoroughly before marking a stage complete

## License

[Your License Here]

## Support

For questions or issues, please refer to the documentation or contact the development team.

---

**Current Stage**: Stage 1 - Basic Marketplace Foundation (90% complete)
**Last Updated**: 2025-11-02
**Status**: ✅ Full marketplace operational with order emails | 🟡 Testing & deployment remaining
