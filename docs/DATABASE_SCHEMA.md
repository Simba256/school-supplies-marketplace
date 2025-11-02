# Database Schema Documentation

This document describes the complete database schema for the School Supplies Marketplace, organized by development stage.

## Table of Contents
- [Stage 1: Basic Marketplace](#stage-1-basic-marketplace)
- [Stage 2: Kits/Bundles](#stage-2-kitsbundles)
- [Stage 3: Inventory Management](#stage-3-inventory-management)
- [Stage 4: Payment Integration](#stage-4-payment-integration)
- [Stage 5: Order Tracking & Barcode](#stage-5-order-tracking--barcode)
- [Stage 6: School Registration](#stage-6-school-registration)
- [Stage 7: Classroom Management](#stage-7-classroom-management)
- [Stage 8: Bulk Order Workflow](#stage-8-bulk-order-workflow)
- [Stage 9: Analytics & Reporting](#stage-9-analytics--reporting)
- [Stage 10: Advanced Features](#stage-10-advanced-features)
- [Indexes & Constraints](#indexes--constraints)
- [Row Level Security](#row-level-security)

---

## Stage 1: Basic Marketplace

### `users` table
Extends Supabase `auth.users` with additional profile data.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(50) NOT NULL DEFAULT 'customer', -- 'customer', 'admin', 'school_admin', 'teacher'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `categories` table
Product categorization (e.g., "Writing Supplies", "Art Supplies").

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL, -- For sub-categories
  image_url TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `products` table
Individual products available for purchase.

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  sku VARCHAR(100) UNIQUE NOT NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  compare_at_price DECIMAL(10, 2) CHECK (compare_at_price >= 0), -- For showing discounts
  cost_price DECIMAL(10, 2) CHECK (cost_price >= 0), -- For profit calculations
  images JSONB DEFAULT '[]'::jsonb, -- Array of image URLs
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  meta_title VARCHAR(255),
  meta_description TEXT,
  -- SEO fields
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `carts` table
Shopping cart sessions (before checkout).

```sql
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(255), -- For guest users
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days'),

  CONSTRAINT user_or_session CHECK (user_id IS NOT NULL OR session_id IS NOT NULL)
);
```

### `cart_items` table
Items in a shopping cart.

```sql
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_at_addition DECIMAL(10, 2) NOT NULL, -- Snapshot price when added
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(cart_id, product_id)
);
```

### `addresses` table
Shipping and billing addresses.

```sql
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('shipping', 'billing', 'both')),
  full_name VARCHAR(255) NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(2) NOT NULL DEFAULT 'US',
  phone VARCHAR(20),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `orders` table
Customer orders.

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., "ORD-2024-00001"
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,

  -- Order status
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  -- 'pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'

  -- Pricing
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  tax_amount DECIMAL(10, 2) DEFAULT 0 CHECK (tax_amount >= 0),
  shipping_cost DECIMAL(10, 2) DEFAULT 0 CHECK (shipping_cost >= 0),
  discount_amount DECIMAL(10, 2) DEFAULT 0 CHECK (discount_amount >= 0),
  total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),

  -- Addresses (denormalized for historical record)
  shipping_address JSONB NOT NULL,
  billing_address JSONB NOT NULL,

  -- Customer info
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20),

  -- Notes
  customer_notes TEXT,
  admin_notes TEXT,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  cancelled_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);
```

### `order_items` table
Items in an order (snapshot of product details at time of purchase).

```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL, -- Can be null if product deleted

  -- Snapshot data (preserved even if product changes/deleted)
  product_name VARCHAR(255) NOT NULL,
  product_sku VARCHAR(100) NOT NULL,
  product_image TEXT,

  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
  total_price DECIMAL(10, 2) NOT NULL CHECK (total_price >= 0),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## Stage 2: Kits/Bundles

### `kits` table
Pre-configured product bundles (e.g., "5th Grade Supply Kit").

```sql
CREATE TABLE kits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  grade_level VARCHAR(50), -- 'K', '1', '2', ..., '12', 'College', etc.
  image_url TEXT,

  -- Pricing
  base_price DECIMAL(10, 2) NOT NULL CHECK (base_price >= 0), -- Sum of individual items
  kit_price DECIMAL(10, 2) NOT NULL CHECK (kit_price >= 0), -- Discounted bundle price
  savings_amount DECIMAL(10, 2) GENERATED ALWAYS AS (base_price - kit_price) STORED,
  savings_percent DECIMAL(5, 2) GENERATED ALWAYS AS (
    CASE WHEN base_price > 0
    THEN ((base_price - kit_price) / base_price * 100)
    ELSE 0 END
  ) STORED,

  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,

  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `kit_items` table
Products included in a kit.

```sql
CREATE TABLE kit_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kit_id UUID NOT NULL REFERENCES kits(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0) DEFAULT 1,
  display_order INTEGER DEFAULT 0,
  is_optional BOOLEAN DEFAULT false, -- Can customer opt-out of this item?

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(kit_id, product_id)
);
```

---

## Stage 3: Inventory Management

### `inventory` table
Stock levels for products.

```sql
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  quantity_available INTEGER NOT NULL DEFAULT 0 CHECK (quantity_available >= 0),
  quantity_reserved INTEGER NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0), -- In pending orders
  quantity_sold INTEGER NOT NULL DEFAULT 0 CHECK (quantity_sold >= 0), -- Historical total

  -- Reorder settings
  low_stock_threshold INTEGER DEFAULT 10,
  reorder_point INTEGER DEFAULT 5,
  reorder_quantity INTEGER DEFAULT 50,

  -- Tracking
  last_restock_date TIMESTAMP WITH TIME ZONE,
  last_restock_quantity INTEGER,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `inventory_transactions` table
Audit trail for inventory changes.

```sql
CREATE TABLE inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  transaction_type VARCHAR(50) NOT NULL,
  -- 'purchase', 'sale', 'return', 'adjustment', 'damage', 'transfer'

  quantity INTEGER NOT NULL, -- Positive for additions, negative for deductions
  quantity_before INTEGER NOT NULL,
  quantity_after INTEGER NOT NULL,

  reference_type VARCHAR(50), -- 'order', 'manual', 'system'
  reference_id UUID, -- order_id if related to an order

  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `low_stock_alerts` table
Alerts for products running low.

```sql
CREATE TABLE low_stock_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity_at_alert INTEGER NOT NULL,
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## Stage 4: Payment Integration

### `payments` table
Payment transactions via Stripe.

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,

  -- Stripe details
  stripe_payment_intent_id VARCHAR(255) UNIQUE,
  stripe_charge_id VARCHAR(255),
  stripe_customer_id VARCHAR(255),

  amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
  currency VARCHAR(3) DEFAULT 'USD',

  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  -- 'pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'

  payment_method VARCHAR(50), -- 'card', 'google_pay', 'apple_pay', etc.

  -- Card details (last 4 digits only for display)
  card_last4 VARCHAR(4),
  card_brand VARCHAR(20), -- 'visa', 'mastercard', etc.

  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE
);
```

### `refunds` table
Payment refunds.

```sql
CREATE TABLE refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,

  stripe_refund_id VARCHAR(255) UNIQUE,

  amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
  reason VARCHAR(50), -- 'duplicate', 'fraudulent', 'customer_request'
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  -- 'pending', 'succeeded', 'failed', 'cancelled'

  notes TEXT,
  processed_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE
);
```

---

## Stage 5: Order Tracking & Barcode

### Updates to `orders` table
```sql
ALTER TABLE orders ADD COLUMN barcode VARCHAR(255) UNIQUE;
ALTER TABLE orders ADD COLUMN qr_code TEXT; -- Base64 encoded QR code image
ALTER TABLE orders ADD COLUMN tracking_number VARCHAR(255);
ALTER TABLE orders ADD COLUMN carrier VARCHAR(100); -- 'USPS', 'FedEx', 'UPS', etc.
ALTER TABLE orders ADD COLUMN shipped_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE orders ADD COLUMN delivered_at TIMESTAMP WITH TIME ZONE;
```

### `order_status_history` table
Track all status changes for an order.

```sql
CREATE TABLE order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,

  from_status VARCHAR(50),
  to_status VARCHAR(50) NOT NULL,

  notes TEXT,
  changed_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `order_scans` table
Track warehouse scans of order barcodes.

```sql
CREATE TABLE order_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,

  scan_type VARCHAR(50) NOT NULL, -- 'pick', 'pack', 'ship', 'deliver'
  scanned_by UUID REFERENCES users(id),
  location VARCHAR(100), -- Warehouse location or station

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `notifications` table
SMS/Email notifications sent to customers.

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,

  type VARCHAR(50) NOT NULL, -- 'email', 'sms'
  event VARCHAR(100) NOT NULL, -- 'order_confirmed', 'order_shipped', etc.

  recipient VARCHAR(255) NOT NULL, -- Email or phone number
  subject VARCHAR(255),
  content TEXT NOT NULL,

  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'failed'
  sent_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## Stage 6: School Registration

### `schools` table
Educational institutions.

```sql
CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,

  -- School details
  school_type VARCHAR(50), -- 'elementary', 'middle', 'high', 'college', 'university'
  district VARCHAR(255),

  -- Contact
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  website VARCHAR(255),

  -- Address
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(2) DEFAULT 'US',

  -- Registration
  registration_code VARCHAR(50) UNIQUE NOT NULL, -- For teachers to join
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'suspended'
  tax_exempt BOOLEAN DEFAULT false,
  tax_id VARCHAR(50), -- EIN or Tax ID

  -- Pricing
  discount_percentage DECIMAL(5, 2) DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),

  -- Admin user who registered the school
  registered_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMP WITH TIME ZONE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `school_users` table
Association between schools and users (teachers, school admins).

```sql
CREATE TABLE school_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  role VARCHAR(50) NOT NULL, -- 'school_admin', 'teacher'
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'

  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMP WITH TIME ZONE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(school_id, user_id)
);
```

---

## Stage 7: Classroom Management

### `classrooms` table
Teacher's classrooms/groups.

```sql
CREATE TABLE classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  name VARCHAR(255) NOT NULL, -- "Mrs. Smith's 5th Grade"
  grade_level VARCHAR(50),
  subject VARCHAR(100), -- Optional for secondary schools
  school_year VARCHAR(20), -- "2024-2025"

  student_count INTEGER DEFAULT 0 CHECK (student_count >= 0),

  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `students` table
Student roster (basic info, no PII beyond necessary).

```sql
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,

  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  student_id VARCHAR(50), -- School's internal ID

  -- Parent contact (optional)
  parent_email VARCHAR(255),
  parent_phone VARCHAR(20),

  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);
```

### `teacher_favorites` table
Products/kits favorited by teachers for quick reordering.

```sql
CREATE TABLE teacher_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  favoritable_type VARCHAR(50) NOT NULL, -- 'product' or 'kit'
  favoritable_id UUID NOT NULL, -- product_id or kit_id

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(teacher_id, favoritable_type, favoritable_id)
);
```

---

## Stage 8: Bulk Order Workflow

### `supply_requests` table
Teacher-initiated supply requests (before becoming orders).

```sql
CREATE TABLE supply_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL,

  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  classroom_id UUID REFERENCES classrooms(id) ON DELETE SET NULL,
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  title VARCHAR(255) NOT NULL,
  description TEXT,

  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  -- 'draft', 'submitted', 'approved', 'rejected', 'ordered', 'cancelled'

  -- Totals
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL DEFAULT 0,

  -- Approval workflow
  submitted_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,

  -- Linked order (once approved and placed)
  order_id UUID REFERENCES orders(id),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `supply_request_items` table
Items in a supply request.

```sql
CREATE TABLE supply_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supply_request_id UUID NOT NULL REFERENCES supply_requests(id) ON DELETE CASCADE,

  item_type VARCHAR(50) NOT NULL, -- 'product' or 'kit'
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  kit_id UUID REFERENCES kits(id) ON DELETE SET NULL,

  -- Snapshot data
  item_name VARCHAR(255) NOT NULL,
  item_sku VARCHAR(100),
  unit_price DECIMAL(10, 2) NOT NULL,

  quantity INTEGER NOT NULL CHECK (quantity > 0),
  total_price DECIMAL(10, 2) NOT NULL,

  notes TEXT, -- Teacher notes about this item

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CHECK ((product_id IS NOT NULL AND kit_id IS NULL) OR (product_id IS NULL AND kit_id IS NOT NULL))
);
```

### `purchase_orders` table
Purchase orders for offline payment tracking.

```sql
CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number VARCHAR(100) UNIQUE NOT NULL,

  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  order_id UUID UNIQUE REFERENCES orders(id) ON DELETE SET NULL,

  amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),

  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  -- 'pending', 'approved', 'paid', 'cancelled'

  payment_method VARCHAR(50), -- 'check', 'bank_transfer', 'invoice'
  payment_terms VARCHAR(100), -- "Net 30", "Due on receipt", etc.

  -- File uploads
  po_document_url TEXT, -- Uploaded PO document
  payment_proof_url TEXT, -- Proof of payment (check image, etc.)

  issued_at TIMESTAMP WITH TIME ZONE,
  due_date DATE,
  paid_at TIMESTAMP WITH TIME ZONE,

  notes TEXT,

  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `bulk_order_quotes` table
Quotes for large bulk orders before finalizing.

```sql
CREATE TABLE bulk_order_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number VARCHAR(50) UNIQUE NOT NULL,

  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES users(id),

  items JSONB NOT NULL, -- Array of {product_id, quantity, unit_price}

  subtotal DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,

  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  -- 'pending', 'sent', 'accepted', 'rejected', 'expired'

  valid_until TIMESTAMP WITH TIME ZONE,

  notes TEXT,
  terms_and_conditions TEXT,

  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE
);
```

---

## Stage 9: Analytics & Reporting

### `analytics_events` table
Track user actions for analytics.

```sql
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  event_type VARCHAR(100) NOT NULL,
  -- 'page_view', 'product_view', 'add_to_cart', 'purchase', 'search', etc.

  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id VARCHAR(255),

  -- Event properties
  properties JSONB DEFAULT '{}'::jsonb,

  -- Request metadata
  ip_address INET,
  user_agent TEXT,
  referrer TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `sales_reports` table (materialized view cache)
Pre-calculated sales data for performance.

```sql
CREATE TABLE sales_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  report_date DATE NOT NULL UNIQUE,

  -- Daily metrics
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(12, 2) DEFAULT 0,
  total_items_sold INTEGER DEFAULT 0,

  -- Customer metrics
  new_customers INTEGER DEFAULT 0,
  returning_customers INTEGER DEFAULT 0,

  -- Order metrics
  average_order_value DECIMAL(10, 2) DEFAULT 0,

  -- By customer type
  b2c_revenue DECIMAL(12, 2) DEFAULT 0,
  b2b_revenue DECIMAL(12, 2) DEFAULT 0,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `product_performance` table
Product-level analytics.

```sql
CREATE TABLE product_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  period_start DATE NOT NULL,
  period_end DATE NOT NULL,

  views INTEGER DEFAULT 0,
  add_to_cart_count INTEGER DEFAULT 0,
  purchase_count INTEGER DEFAULT 0,
  units_sold INTEGER DEFAULT 0,
  revenue DECIMAL(12, 2) DEFAULT 0,

  conversion_rate DECIMAL(5, 2), -- (purchases / views * 100)

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(product_id, period_start, period_end)
);
```

---

## Stage 10: Advanced Features

### `wishlists` table
Customer wishlists.

```sql
CREATE TABLE wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) DEFAULT 'My Wishlist',
  is_public BOOLEAN DEFAULT false,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `wishlist_items` table
```sql
CREATE TABLE wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wishlist_id UUID NOT NULL REFERENCES wishlists(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  notes TEXT,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(wishlist_id, product_id)
);
```

### `product_reviews` table
Customer reviews and ratings.

```sql
CREATE TABLE product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL, -- Verified purchase

  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(255),
  content TEXT,

  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false, -- For moderation

  helpful_count INTEGER DEFAULT 0,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(product_id, user_id) -- One review per user per product
);
```

### `discount_codes` table
Promotional discount codes.

```sql
CREATE TABLE discount_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,

  type VARCHAR(50) NOT NULL, -- 'percentage', 'fixed_amount', 'free_shipping'
  value DECIMAL(10, 2) NOT NULL,

  min_purchase_amount DECIMAL(10, 2), -- Minimum order value
  max_discount_amount DECIMAL(10, 2), -- Max discount for percentage types

  usage_limit INTEGER, -- Total times code can be used
  usage_count INTEGER DEFAULT 0,
  usage_limit_per_user INTEGER, -- Times each user can use it

  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,

  is_active BOOLEAN DEFAULT true,

  -- Restrictions
  applicable_to VARCHAR(50), -- 'all', 'products', 'categories', 'schools'
  applicable_ids JSONB, -- Array of product/category/school IDs

  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `discount_code_usage` table
Track discount code usage.

```sql
CREATE TABLE discount_code_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discount_code_id UUID NOT NULL REFERENCES discount_codes(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,

  discount_amount DECIMAL(10, 2) NOT NULL,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(discount_code_id, order_id)
);
```

### `loyalty_points` table
Customer loyalty program.

```sql
CREATE TABLE loyalty_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  points_balance INTEGER DEFAULT 0 CHECK (points_balance >= 0),
  lifetime_points INTEGER DEFAULT 0,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `loyalty_transactions` table
```sql
CREATE TABLE loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  transaction_type VARCHAR(50) NOT NULL, -- 'earned', 'redeemed', 'expired'
  points INTEGER NOT NULL, -- Positive for earned, negative for redeemed

  reference_type VARCHAR(50), -- 'order', 'review', 'referral', etc.
  reference_id UUID,

  description TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `reorder_reminders` table
Automated reminders for reordering.

```sql
CREATE TABLE reorder_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  reminder_type VARCHAR(50) NOT NULL, -- 'back_to_school', 'seasonal', 'custom'

  frequency VARCHAR(50), -- 'yearly', 'quarterly', 'monthly'
  next_reminder_date DATE,

  is_active BOOLEAN DEFAULT true,

  -- Suggested products (based on past orders)
  suggested_products JSONB DEFAULT '[]'::jsonb,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## Indexes & Constraints

### Stage 1 Indexes
```sql
-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Products
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_search ON products USING gin(to_tsvector('english', name || ' ' || coalesce(description, '')));

-- Orders
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_number ON orders(order_number);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

-- Cart
CREATE INDEX idx_carts_user ON carts(user_id);
CREATE INDEX idx_carts_session ON carts(session_id);
```

### Additional Indexes (Later Stages)
```sql
-- Schools
CREATE INDEX idx_schools_status ON schools(status);
CREATE INDEX idx_schools_registration_code ON schools(registration_code);

-- Inventory
CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_low_stock ON inventory(quantity_available) WHERE quantity_available <= low_stock_threshold;

-- Analytics
CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_user ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_created ON analytics_events(created_at);
```

---

## Row Level Security (RLS)

### Enable RLS on all tables
```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
-- ... enable for all tables
```

### Example Policies

#### Products (public read, admin write)
```sql
CREATE POLICY "Public can view active products"
  ON products FOR SELECT
  USING (is_active = true AND deleted_at IS NULL);

CREATE POLICY "Admins can manage products"
  ON products FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );
```

#### Orders (users see own, admins see all)
```sql
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );
```

---

## Database Functions & Triggers

### Auto-update `updated_at` timestamp
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Repeat for other tables...
```

### Generate order numbers
```sql
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYY-MM') || '-' ||
                      LPAD(nextval('order_number_seq')::TEXT, 5, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE order_number_seq;

CREATE TRIGGER generate_order_number_trigger
  BEFORE INSERT ON orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL)
  EXECUTE FUNCTION generate_order_number();
```

---

## Migration Strategy

Each stage will have its own migration file:
- `001_stage_1_basic_marketplace.sql`
- `002_stage_2_kits_bundles.sql`
- `003_stage_3_inventory.sql`
- etc.

This allows us to:
1. Build and test stage-by-stage
2. Rollback if needed
3. Track schema evolution
4. Document changes clearly

---

**Last Updated**: 2025-10-31
**Database Version**: Stage 1 (Initial)
