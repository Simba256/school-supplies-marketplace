# API Documentation

REST API endpoints for the School Supplies Marketplace, organized by development stage.

## Base URL
```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## Authentication

All endpoints requiring authentication use **Supabase Auth** with JWT tokens.

### Headers
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Response Format
All API responses follow this structure:

```typescript
{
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
    totalPages: number
  }
}
```

---

## Table of Contents
- [Stage 1: Basic Marketplace](#stage-1-basic-marketplace)
- [Stage 2: Kits/Bundles](#stage-2-kitsbundles)
- [Stage 3: Inventory Management](#stage-3-inventory-management)
- [Stage 4: Payment Integration](#stage-4-payment-integration)
- [Stage 5: Order Tracking](#stage-5-order-tracking)
- [Stage 6: School Registration](#stage-6-school-registration)
- [Stage 7: Classroom Management](#stage-7-classroom-management)
- [Stage 8: Bulk Orders](#stage-8-bulk-orders)
- [Stage 9: Analytics](#stage-9-analytics)
- [Stage 10: Advanced Features](#stage-10-advanced-features)

---

## Stage 1: Basic Marketplace

### Authentication

#### POST `/api/auth/register`
Create a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "fullName": "John Doe",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "fullName": "John Doe"
    },
    "session": {
      "access_token": "jwt_token",
      "refresh_token": "refresh_token"
    }
  }
}
```

#### POST `/api/auth/login`
User login.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

#### POST `/api/auth/logout`
User logout (requires auth).

#### GET `/api/auth/me`
Get current user profile (requires auth).

---

### Categories

#### GET `/api/categories`
Get all active categories.

**Query Parameters:**
- `includeInactive` (boolean) - Include inactive categories (admin only)
- `parentId` (uuid) - Filter by parent category

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Writing Supplies",
      "slug": "writing-supplies",
      "description": "Pens, pencils, markers...",
      "imageUrl": "https://...",
      "productCount": 45
    }
  ]
}
```

#### POST `/api/categories`
Create a category (admin only).

**Request:**
```json
{
  "name": "Art Supplies",
  "slug": "art-supplies",
  "description": "Everything for creative learning",
  "parentId": null,
  "imageUrl": "https://..."
}
```

#### PATCH `/api/categories/:id`
Update a category (admin only).

#### DELETE `/api/categories/:id`
Delete a category (admin only, soft delete).

---

### Products

#### GET `/api/products`
Get all products with filtering and pagination.

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `categoryId` (uuid) - Filter by category
- `search` (string) - Search in name/description
- `minPrice` (number) - Minimum price
- `maxPrice` (number) - Maximum price
- `isFeatured` (boolean) - Only featured products
- `sortBy` (string) - `price_asc`, `price_desc`, `name`, `newest`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Blue Ballpoint Pen (12 Pack)",
      "slug": "blue-ballpoint-pen-12-pack",
      "description": "Smooth writing pens...",
      "sku": "PEN-BLUE-12",
      "price": 8.99,
      "compareAtPrice": 12.99,
      "images": ["https://...", "https://..."],
      "category": {
        "id": "uuid",
        "name": "Writing Supplies"
      },
      "isActive": true,
      "isFeatured": false
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

#### GET `/api/products/:id`
Get a single product by ID or slug.

#### POST `/api/products`
Create a product (admin only).

**Request:**
```json
{
  "categoryId": "uuid",
  "name": "Red Marker Set",
  "slug": "red-marker-set",
  "description": "Vibrant red markers for all surfaces",
  "sku": "MARK-RED-24",
  "price": 15.99,
  "compareAtPrice": 19.99,
  "costPrice": 8.00,
  "images": ["https://..."],
  "isActive": true,
  "isFeatured": false
}
```

#### PATCH `/api/products/:id`
Update a product (admin only).

#### DELETE `/api/products/:id`
Delete a product (admin only, soft delete).

---

### Cart

#### GET `/api/cart`
Get current user's cart (requires auth or session).

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "items": [
      {
        "id": "uuid",
        "product": {
          "id": "uuid",
          "name": "Blue Pen Set",
          "price": 8.99,
          "images": ["https://..."]
        },
        "quantity": 3,
        "priceAtAddition": 8.99,
        "subtotal": 26.97
      }
    ],
    "subtotal": 26.97,
    "itemCount": 3
  }
}
```

#### POST `/api/cart/items`
Add item to cart.

**Request:**
```json
{
  "productId": "uuid",
  "quantity": 2
}
```

#### PATCH `/api/cart/items/:id`
Update cart item quantity.

**Request:**
```json
{
  "quantity": 5
}
```

#### DELETE `/api/cart/items/:id`
Remove item from cart.

#### DELETE `/api/cart`
Clear entire cart.

---

### Orders

#### GET `/api/orders`
Get user's orders (requires auth).

**Query Parameters:**
- `page` (number)
- `limit` (number)
- `status` (string) - Filter by status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "orderNumber": "ORD-2024-10-00001",
      "status": "pending",
      "subtotal": 45.99,
      "taxAmount": 3.68,
      "shippingCost": 5.99,
      "total": 55.66,
      "itemCount": 5,
      "createdAt": "2024-10-31T12:00:00Z"
    }
  ],
  "pagination": {...}
}
```

#### GET `/api/orders/:id`
Get order details (requires auth, own orders only).

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "ORD-2024-10-00001",
    "status": "pending",
    "items": [
      {
        "id": "uuid",
        "productName": "Blue Pen Set",
        "productSku": "PEN-BLUE-12",
        "quantity": 2,
        "unitPrice": 8.99,
        "totalPrice": 17.98
      }
    ],
    "subtotal": 45.99,
    "taxAmount": 3.68,
    "shippingCost": 5.99,
    "total": 55.66,
    "shippingAddress": {
      "fullName": "John Doe",
      "addressLine1": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "postalCode": "62701",
      "country": "US"
    },
    "customerEmail": "user@example.com",
    "createdAt": "2024-10-31T12:00:00Z"
  }
}
```

#### POST `/api/orders`
Create an order from cart (requires auth).

**Request:**
```json
{
  "shippingAddress": {
    "fullName": "John Doe",
    "addressLine1": "123 Main St",
    "addressLine2": "Apt 4B",
    "city": "Springfield",
    "state": "IL",
    "postalCode": "62701",
    "country": "US",
    "phone": "+1234567890"
  },
  "billingAddress": {
    // Same structure as shipping, or "sameAsShipping": true
  },
  "customerNotes": "Please ring doorbell"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "orderId": "uuid",
    "orderNumber": "ORD-2024-10-00001"
  }
}
```

---

### Admin - Orders

#### GET `/api/admin/orders`
Get all orders (admin only).

**Query Parameters:**
- `page`, `limit`
- `status`
- `dateFrom`, `dateTo`
- `search` - Search by order number or customer email

#### PATCH `/api/admin/orders/:id/status`
Update order status (admin only).

**Request:**
```json
{
  "status": "processing",
  "notes": "Started processing"
}
```

---

### Admin - Products

#### POST `/api/admin/products/bulk-import`
Bulk import products via CSV (admin only).

**Request (multipart/form-data):**
```
file: products.csv
```

---

### Addresses

#### GET `/api/addresses`
Get user's saved addresses (requires auth).

#### POST `/api/addresses`
Save a new address (requires auth).

**Request:**
```json
{
  "type": "shipping",
  "fullName": "John Doe",
  "addressLine1": "123 Main St",
  "city": "Springfield",
  "state": "IL",
  "postalCode": "62701",
  "country": "US",
  "phone": "+1234567890",
  "isDefault": true
}
```

#### PATCH `/api/addresses/:id`
Update address.

#### DELETE `/api/addresses/:id`
Delete address.

---

## Stage 2: Kits/Bundles

### Kits

#### GET `/api/kits`
Get all active kits.

**Query Parameters:**
- `gradeLevel` (string) - Filter by grade
- `featured` (boolean)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "5th Grade Complete Supply Kit",
      "slug": "5th-grade-complete-kit",
      "description": "Everything your 5th grader needs",
      "gradeLevel": "5",
      "basePrice": 89.99,
      "kitPrice": 74.99,
      "savingsAmount": 15.00,
      "savingsPercent": 16.67,
      "imageUrl": "https://...",
      "itemCount": 25
    }
  ]
}
```

#### GET `/api/kits/:id`
Get kit details including all items.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "5th Grade Kit",
    "items": [
      {
        "product": {
          "id": "uuid",
          "name": "Blue Pen Set",
          "price": 8.99,
          "images": ["https://..."]
        },
        "quantity": 2,
        "isOptional": false
      }
    ],
    "basePrice": 89.99,
    "kitPrice": 74.99
  }
}
```

#### POST `/api/cart/kits`
Add entire kit to cart.

**Request:**
```json
{
  "kitId": "uuid",
  "quantity": 1,
  "excludedItems": ["product-uuid-1"] // Optional items to exclude
}
```

#### POST `/api/admin/kits`
Create a kit (admin only).

**Request:**
```json
{
  "name": "Kindergarten Starter Kit",
  "slug": "kindergarten-starter-kit",
  "description": "Perfect for K students",
  "gradeLevel": "K",
  "items": [
    {
      "productId": "uuid",
      "quantity": 2,
      "isOptional": false
    }
  ],
  "kitPrice": 49.99
}
```

---

## Stage 3: Inventory Management

### Inventory

#### GET `/api/admin/inventory`
Get inventory levels (admin only).

**Query Parameters:**
- `lowStock` (boolean) - Only show low stock items
- `outOfStock` (boolean)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": "uuid",
      "productName": "Blue Pen Set",
      "sku": "PEN-BLUE-12",
      "quantityAvailable": 45,
      "quantityReserved": 12,
      "lowStockThreshold": 20,
      "isLowStock": false,
      "lastRestockDate": "2024-10-15T10:00:00Z"
    }
  ]
}
```

#### PATCH `/api/admin/inventory/:productId`
Update inventory (admin only).

**Request:**
```json
{
  "quantityAvailable": 100,
  "lowStockThreshold": 15,
  "reorderPoint": 10,
  "notes": "Received shipment"
}
```

#### POST `/api/admin/inventory/:productId/adjust`
Manual inventory adjustment (admin only).

**Request:**
```json
{
  "quantity": -5,
  "reason": "damage",
  "notes": "Water damage from leak"
}
```

#### GET `/api/admin/inventory/alerts`
Get low stock alerts (admin only).

#### GET `/api/admin/inventory/transactions`
Get inventory transaction history (admin only).

---

## Stage 4: Payment Integration

### Payments

#### POST `/api/payments/create-intent`
Create Stripe payment intent (requires auth).

**Request:**
```json
{
  "orderId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "clientSecret": "pi_xxx_secret_xxx",
    "amount": 5566
  }
}
```

#### POST `/api/payments/confirm`
Confirm payment after Stripe processing.

**Request:**
```json
{
  "paymentIntentId": "pi_xxx",
  "orderId": "uuid"
}
```

#### POST `/api/admin/payments/:id/refund`
Initiate a refund (admin only).

**Request:**
```json
{
  "amount": 55.66,
  "reason": "customer_request",
  "notes": "Customer changed mind"
}
```

#### GET `/api/admin/payments`
Get all payments (admin only).

---

## Stage 5: Order Tracking

### Order Tracking

#### GET `/api/orders/:id/tracking`
Get order tracking details (requires auth).

**Response:**
```json
{
  "success": true,
  "data": {
    "orderId": "uuid",
    "orderNumber": "ORD-2024-10-00001",
    "status": "shipped",
    "barcode": "ORD202410000012024",
    "qrCode": "data:image/png;base64,...",
    "trackingNumber": "1Z999AA10123456784",
    "carrier": "UPS",
    "estimatedDelivery": "2024-11-05",
    "statusHistory": [
      {
        "status": "pending",
        "timestamp": "2024-10-31T12:00:00Z",
        "notes": "Order received"
      },
      {
        "status": "processing",
        "timestamp": "2024-10-31T14:30:00Z",
        "notes": "Processing started"
      },
      {
        "status": "shipped",
        "timestamp": "2024-11-01T09:00:00Z",
        "notes": "Shipped via UPS"
      }
    ]
  }
}
```

#### PATCH `/api/admin/orders/:id/shipping`
Update shipping info (admin only).

**Request:**
```json
{
  "trackingNumber": "1Z999AA10123456784",
  "carrier": "UPS",
  "shippedAt": "2024-11-01T09:00:00Z"
}
```

#### POST `/api/admin/orders/:id/scan`
Scan order barcode (admin/warehouse only).

**Request:**
```json
{
  "scanType": "pack",
  "location": "Station 3"
}
```

#### GET `/api/admin/orders/ready-to-ship`
Get orders ready for shipping (admin only).

---

## Stage 6: School Registration

### Schools

#### POST `/api/schools/register`
Register a new school (requires auth).

**Request:**
```json
{
  "name": "Springfield Elementary",
  "schoolType": "elementary",
  "district": "Springfield District",
  "email": "admin@springfield-elem.edu",
  "phone": "+1234567890",
  "address": {
    "addressLine1": "742 Evergreen Terrace",
    "city": "Springfield",
    "state": "IL",
    "postalCode": "62701"
  },
  "taxExempt": true,
  "taxId": "12-3456789"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "schoolId": "uuid",
    "registrationCode": "SPRING-ELEM-2024",
    "status": "pending"
  }
}
```

#### GET `/api/schools/:id`
Get school details (requires auth, school member or admin).

#### POST `/api/schools/join`
Join a school using registration code (requires auth, teacher only).

**Request:**
```json
{
  "registrationCode": "SPRING-ELEM-2024"
}
```

#### GET `/api/schools/:id/members`
Get school members (requires auth, school admin or platform admin).

#### PATCH `/api/schools/:id/members/:userId/approve`
Approve teacher membership (requires auth, school admin).

#### GET `/api/admin/schools/pending`
Get schools pending approval (platform admin only).

#### PATCH `/api/admin/schools/:id/approve`
Approve school registration (platform admin only).

**Request:**
```json
{
  "discountPercentage": 15
}
```

---

## Stage 7: Classroom Management

### Classrooms

#### GET `/api/schools/:schoolId/classrooms`
Get school's classrooms (requires auth, school member).

#### POST `/api/classrooms`
Create a classroom (requires auth, teacher).

**Request:**
```json
{
  "schoolId": "uuid",
  "name": "Mrs. Smith's 5th Grade",
  "gradeLevel": "5",
  "subject": "General",
  "schoolYear": "2024-2025",
  "studentCount": 24
}
```

#### GET `/api/classrooms/:id`
Get classroom details (requires auth, teacher or school admin).

#### PATCH `/api/classrooms/:id`
Update classroom (requires auth, teacher owner).

#### DELETE `/api/classrooms/:id`
Delete classroom (requires auth, teacher owner).

### Students

#### GET `/api/classrooms/:id/students`
Get classroom roster (requires auth).

#### POST `/api/classrooms/:id/students`
Add student to classroom (requires auth, teacher).

**Request:**
```json
{
  "firstName": "Lisa",
  "lastName": "Simpson",
  "studentId": "12345",
  "parentEmail": "parent@example.com",
  "parentPhone": "+1234567890"
}
```

#### PATCH `/api/students/:id`
Update student info.

#### DELETE `/api/students/:id`
Remove student from classroom.

### Teacher Favorites

#### GET `/api/favorites`
Get teacher's favorited products/kits (requires auth, teacher).

#### POST `/api/favorites`
Add to favorites (requires auth, teacher).

**Request:**
```json
{
  "type": "product",
  "id": "uuid"
}
```

#### DELETE `/api/favorites/:id`
Remove from favorites.

---

## Stage 8: Bulk Orders

### Supply Requests

#### GET `/api/supply-requests`
Get teacher's supply requests (requires auth, teacher).

#### POST `/api/supply-requests`
Create a supply request (requires auth, teacher).

**Request:**
```json
{
  "schoolId": "uuid",
  "classroomId": "uuid",
  "title": "Q2 Classroom Supplies",
  "description": "Supplies needed for second quarter",
  "items": [
    {
      "type": "product",
      "productId": "uuid",
      "quantity": 10,
      "notes": "Need blue color only"
    }
  ]
}
```

#### GET `/api/supply-requests/:id`
Get supply request details.

#### PATCH `/api/supply-requests/:id`
Update supply request (draft only).

#### POST `/api/supply-requests/:id/submit`
Submit request for approval.

#### POST `/api/supply-requests/:id/approve`
Approve supply request (requires auth, school admin).

#### POST `/api/supply-requests/:id/reject`
Reject supply request (requires auth, school admin).

**Request:**
```json
{
  "reason": "Budget constraints for this quarter"
}
```

#### POST `/api/supply-requests/:id/convert-to-order`
Convert approved request to order (requires auth, school admin).

### Purchase Orders

#### POST `/api/purchase-orders`
Create a PO for an order (requires auth, school admin).

**Request:**
```json
{
  "orderId": "uuid",
  "poNumber": "PO-2024-001",
  "paymentMethod": "invoice",
  "paymentTerms": "Net 30",
  "dueDate": "2024-12-01"
}
```

#### GET `/api/purchase-orders/:id`
Get PO details.

#### POST `/api/purchase-orders/:id/upload-document`
Upload PO document (requires auth).

#### POST `/api/admin/purchase-orders/:id/mark-paid`
Mark PO as paid (admin only).

### Bulk Quotes

#### POST `/api/quotes`
Request a bulk order quote (requires auth, school admin).

**Request:**
```json
{
  "schoolId": "uuid",
  "items": [
    {
      "productId": "uuid",
      "quantity": 500
    }
  ],
  "notes": "Need delivery by August 15"
}
```

#### GET `/api/quotes/:id`
Get quote details.

#### POST `/api/admin/quotes/:id/send`
Send quote to school (admin only).

**Request:**
```json
{
  "items": [
    {
      "productId": "uuid",
      "quantity": 500,
      "unitPrice": 7.99
    }
  ],
  "discountAmount": 100,
  "validUntil": "2024-12-31",
  "termsAndConditions": "..."
}
```

---

## Stage 9: Analytics

### Analytics

#### GET `/api/admin/analytics/dashboard`
Get dashboard metrics (admin only).

**Response:**
```json
{
  "success": true,
  "data": {
    "today": {
      "revenue": 1234.56,
      "orders": 15,
      "newCustomers": 3
    },
    "month": {
      "revenue": 45678.90,
      "orders": 234,
      "averageOrderValue": 195.12
    },
    "topProducts": [
      {
        "productId": "uuid",
        "name": "Blue Pen Set",
        "unitsSold": 156,
        "revenue": 1402.44
      }
    ]
  }
}
```

#### GET `/api/admin/analytics/sales`
Get sales reports (admin only).

**Query Parameters:**
- `dateFrom`, `dateTo`
- `groupBy` - `day`, `week`, `month`

#### GET `/api/admin/analytics/products`
Get product performance (admin only).

#### GET `/api/admin/analytics/schools`
Get school adoption and ordering metrics (admin only).

#### POST `/api/analytics/events`
Track analytics event (client-side).

**Request:**
```json
{
  "eventType": "product_view",
  "properties": {
    "productId": "uuid",
    "source": "search"
  }
}
```

---

## Stage 10: Advanced Features

### Wishlists

#### GET `/api/wishlists`
Get user's wishlists (requires auth).

#### POST `/api/wishlists`
Create wishlist (requires auth).

#### POST `/api/wishlists/:id/items`
Add item to wishlist.

#### DELETE `/api/wishlists/:id/items/:itemId`
Remove from wishlist.

### Reviews

#### GET `/api/products/:id/reviews`
Get product reviews.

#### POST `/api/products/:id/reviews`
Create a review (requires auth, purchased product).

**Request:**
```json
{
  "rating": 5,
  "title": "Great pens!",
  "content": "These pens write smoothly..."
}
```

#### POST `/api/reviews/:id/helpful`
Mark review as helpful (requires auth).

### Discount Codes

#### POST `/api/cart/apply-discount`
Apply discount code to cart (requires auth).

**Request:**
```json
{
  "code": "BACKTOSCHOOL20"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "discountAmount": 12.50,
    "newTotal": 62.49
  }
}
```

#### POST `/api/admin/discount-codes`
Create discount code (admin only).

**Request:**
```json
{
  "code": "TEACHER15",
  "type": "percentage",
  "value": 15,
  "minPurchaseAmount": 50,
  "validFrom": "2024-08-01",
  "validUntil": "2024-09-30",
  "usageLimit": 500
}
```

### Loyalty Program

#### GET `/api/loyalty`
Get user's loyalty points (requires auth).

#### GET `/api/loyalty/transactions`
Get points transaction history (requires auth).

### Reorder Reminders

#### POST `/api/reorder-reminders`
Set up reorder reminder (requires auth).

**Request:**
```json
{
  "reminderType": "back_to_school",
  "frequency": "yearly"
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `DUPLICATE_ENTRY` | 409 | Resource already exists |
| `INSUFFICIENT_STOCK` | 400 | Not enough inventory |
| `PAYMENT_FAILED` | 402 | Payment processing failed |
| `INTERNAL_ERROR` | 500 | Server error |

## Rate Limiting

- **Anonymous users**: 100 requests per 15 minutes
- **Authenticated users**: 1000 requests per 15 minutes
- **Admin users**: 5000 requests per 15 minutes
- **Auth endpoints**: 5 requests per 15 minutes (all users)

---

**Last Updated**: 2025-10-31
**API Version**: v1
