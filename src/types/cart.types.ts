export interface Cart {
  id: string
  user_id: string | null
  session_id: string | null
  created_at: string
  updated_at: string
  expires_at: string
}

export interface CartItem {
  id: string
  cart_id: string
  product_id: string
  quantity: number
  price_at_addition: number
  created_at: string
  updated_at: string
  product?: {
    id: string
    name: string
    slug: string
    price: number
    image_url: string | null
    is_active: boolean
  }
}

export interface CartWithItems extends Cart {
  items: CartItem[]
}

export interface CartSummary {
  subtotal: number
  tax: number
  shipping: number
  total: number
  itemCount: number
}

export interface AddToCartRequest {
  product_id: string
  quantity: number
}

export interface UpdateCartItemRequest {
  quantity: number
}
