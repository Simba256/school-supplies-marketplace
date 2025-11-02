export interface Product {
  id: string
  category_id: string | null
  name: string
  slug: string
  description: string | null
  sku: string
  price: number
  image_url: string | null
  is_active: boolean
  is_featured: boolean
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface ProductWithCategory extends Product {
  category?: Category | null
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  parent_id: string | null
  image_url: string | null
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface CategoryWithChildren extends Category {
  children?: Category[]
}

export interface ProductFilters {
  category_id?: string
  search?: string
  min_price?: number
  max_price?: number
  is_featured?: boolean
  sort_by?: 'name' | 'price' | 'created_at'
  sort_order?: 'asc' | 'desc'
  page?: number
  limit?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
