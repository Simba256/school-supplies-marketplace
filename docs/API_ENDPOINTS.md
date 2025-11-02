# API Endpoints Documentation

**Last Updated**: 2025-11-01
**Status**: Phase 3 - Product Catalog APIs Complete

---

## Categories API

### GET /api/categories
List all active categories.

**Authentication**: None required (public endpoint)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Notebooks",
      "slug": "notebooks",
      "description": "Various types of notebooks",
      "parent_id": null,
      "image_url": "https://...",
      "display_order": 0,
      "is_active": true,
      "created_at": "2025-11-01T10:00:00Z",
      "updated_at": "2025-11-01T10:00:00Z",
      "deleted_at": null
    }
  ]
}
```

---

### GET /api/categories/[id]
Get a single category by ID.

**Authentication**: None required (public endpoint)

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Notebooks",
    "slug": "notebooks",
    "description": "Various types of notebooks",
    "parent_id": null,
    "image_url": "https://...",
    "display_order": 0,
    "is_active": true,
    "created_at": "2025-11-01T10:00:00Z",
    "updated_at": "2025-11-01T10:00:00Z",
    "deleted_at": null
  }
}
```

**Error Response** (404):
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Category not found"
  }
}
```

---

### POST /api/categories
Create a new category (admin only).

**Authentication**: Required (Admin role)

**Request Body**:
```json
{
  "name": "Notebooks",
  "slug": "notebooks",
  "description": "Various types of notebooks",
  "parent_id": null,
  "image_url": "https://...",
  "display_order": 0,
  "is_active": true
}
```

**Validation Rules**:
- `name`: Required, max 100 characters
- `slug`: Required, max 100 characters, lowercase letters/numbers/hyphens only
- `description`: Optional
- `parent_id`: Optional UUID
- `image_url`: Optional URL
- `display_order`: Optional integer, default 0
- `is_active`: Optional boolean, default true

**Response** (201):
```json
{
  "success": true,
  "data": { /* created category */ }
}
```

**Error Responses**:
- 400: Validation error or duplicate slug
- 403: Unauthorized (not admin)

---

### PUT /api/categories/[id]
Update a category (admin only).

**Authentication**: Required (Admin role)

**Request Body**: Same as POST, all fields optional

**Response**:
```json
{
  "success": true,
  "data": { /* updated category */ }
}
```

**Error Responses**:
- 400: Validation error or duplicate slug
- 403: Unauthorized (not admin)
- 404: Category not found

---

### DELETE /api/categories/[id]
Soft delete a category (admin only).

**Authentication**: Required (Admin role)

**Response**:
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

**Error Responses**:
- 403: Unauthorized (not admin)
- 404: Category not found

---

## Products API

### GET /api/products
List products with filters and pagination.

**Authentication**: None required (public endpoint)

**Query Parameters**:
- `category_id` (optional): Filter by category UUID
- `search` (optional): Search in name, description, SKU
- `min_price` (optional): Minimum price filter
- `max_price` (optional): Maximum price filter
- `is_featured` (optional): Filter featured products (true/false)
- `sort_by` (optional): Sort field - `name`, `price`, `created_at` (default: `created_at`)
- `sort_order` (optional): `asc` or `desc` (default: `desc`)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page, max 100 (default: 20)

**Example Request**:
```
GET /api/products?category_id=uuid&search=pencil&min_price=5&max_price=50&page=1&limit=20&sort_by=price&sort_order=asc
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "category_id": "uuid",
      "name": "Blue Ballpoint Pen",
      "slug": "blue-ballpoint-pen",
      "description": "Smooth writing pen",
      "sku": "PEN-001",
      "price": 1.99,
      "compare_at_price": 2.99,
      "cost_price": 0.50,
      "images": ["https://..."],
      "is_active": true,
      "is_featured": false,
      "meta_title": "Blue Ballpoint Pen - School Supplies",
      "meta_description": "...",
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-11-01T10:00:00Z",
      "updated_at": "2025-11-01T10:00:00Z",
      "deleted_at": null,
      "category": {
        "id": "uuid",
        "name": "Pens",
        "slug": "pens"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 145,
    "totalPages": 8
  }
}
```

---

### GET /api/products/[id]
Get a single product by ID.

**Authentication**: None required (public endpoint)

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "category_id": "uuid",
    "name": "Blue Ballpoint Pen",
    "slug": "blue-ballpoint-pen",
    "description": "Smooth writing pen",
    "sku": "PEN-001",
    "price": 1.99,
    "compare_at_price": 2.99,
    "cost_price": 0.50,
    "images": ["https://..."],
    "is_active": true,
    "is_featured": false,
    "meta_title": "Blue Ballpoint Pen - School Supplies",
    "meta_description": "...",
    "created_by": "uuid",
    "updated_by": "uuid",
    "created_at": "2025-11-01T10:00:00Z",
    "updated_at": "2025-11-01T10:00:00Z",
    "deleted_at": null,
    "category": {
      "id": "uuid",
      "name": "Pens",
      "slug": "pens"
    }
  }
}
```

**Error Response** (404):
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Product not found"
  }
}
```

---

### POST /api/products
Create a new product (admin only).

**Authentication**: Required (Admin role)

**Request Body**:
```json
{
  "category_id": "uuid",
  "name": "Blue Ballpoint Pen",
  "slug": "blue-ballpoint-pen",
  "description": "Smooth writing pen",
  "sku": "PEN-001",
  "price": 1.99,
  "compare_at_price": 2.99,
  "cost_price": 0.50,
  "images": ["https://..."],
  "is_active": true,
  "is_featured": false,
  "meta_title": "Blue Ballpoint Pen - School Supplies",
  "meta_description": "..."
}
```

**Validation Rules**:
- `name`: Required, max 255 characters
- `slug`: Required, max 255 characters, lowercase letters/numbers/hyphens only
- `sku`: Required, max 100 characters, must be unique
- `price`: Required, must be positive number
- `compare_at_price`: Optional, must be positive number
- `cost_price`: Optional, must be positive number
- `images`: Optional array of URLs
- `is_active`: Optional boolean, default true
- `is_featured`: Optional boolean, default false
- `category_id`: Optional UUID
- `description`: Optional
- `meta_title`: Optional, max 255 characters
- `meta_description`: Optional

**Response** (201):
```json
{
  "success": true,
  "data": { /* created product */ }
}
```

**Error Responses**:
- 400: Validation error, duplicate slug, or duplicate SKU
- 403: Unauthorized (not admin)

---

### PUT /api/products/[id]
Update a product (admin only).

**Authentication**: Required (Admin role)

**Request Body**: Same as POST, all fields optional

**Response**:
```json
{
  "success": true,
  "data": { /* updated product */ }
}
```

**Error Responses**:
- 400: Validation error, duplicate slug, or duplicate SKU
- 403: Unauthorized (not admin)
- 404: Product not found

---

### DELETE /api/products/[id]
Soft delete a product (admin only).

**Authentication**: Required (Admin role)

**Response**:
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

**Error Responses**:
- 403: Unauthorized (not admin)
- 404: Product not found

---

## Error Response Format

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": "Optional additional details"
  }
}
```

**Common Error Codes**:
- `VALIDATION_ERROR`: Invalid input data
- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `DUPLICATE_SLUG`: Slug already exists
- `DUPLICATE_SKU`: SKU already exists
- `DATABASE_ERROR`: Database operation failed
- `INTERNAL_ERROR`: Unexpected server error

---

## Authentication

Protected endpoints require:
1. Valid session cookie (set by Supabase Auth)
2. Appropriate role (admin for write operations)

Admin-only endpoints will return 403 if accessed by non-admin users.

---

## Rate Limiting

**To be implemented in future stages**

Recommended limits:
- Public endpoints: 100 requests/minute
- Authenticated endpoints: 200 requests/minute
- Admin endpoints: 500 requests/minute

---

## Testing

Use curl or tools like Postman to test endpoints:

```bash
# List products
curl http://localhost:3001/api/products

# Get single product
curl http://localhost:3001/api/products/[id]

# Search products
curl "http://localhost:3001/api/products?search=pen&page=1&limit=10"

# List categories
curl http://localhost:3001/api/categories

# Create product (requires admin auth)
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","slug":"test-product","sku":"TEST-001","price":9.99}'
```

---

## Notes

- All endpoints return JSON
- All timestamps are in ISO 8601 format (UTC)
- Soft deletes are used (items marked with `deleted_at` timestamp)
- Public endpoints only return active, non-deleted items
- Admin endpoints can access all items including deleted ones (future enhancement)
