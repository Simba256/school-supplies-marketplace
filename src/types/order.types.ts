/**
 * Order Types
 * Database schema for customer orders and order items
 */

import { AddressSnapshot } from "./address.types"

export type OrderStatus =
  | "pending"
  | "processing"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"

export interface Order {
  id: string
  order_number: string
  user_id: string | null

  status: OrderStatus

  // Pricing
  subtotal: number
  tax_amount: number
  shipping_cost: number
  discount_amount: number
  total: number

  // Addresses (stored as JSONB snapshots)
  shipping_address: AddressSnapshot
  billing_address: AddressSnapshot

  // Customer info
  customer_email: string
  customer_phone: string | null

  // Notes
  customer_notes: string | null
  admin_notes: string | null

  // Timestamps
  created_at: string
  updated_at: string
  cancelled_at: string | null
  completed_at: string | null
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null

  // Product snapshot (preserved even if product is deleted)
  product_name: string
  product_sku: string
  product_image: string | null

  quantity: number
  unit_price: number
  total_price: number

  created_at: string
}

// Order with items
export interface OrderWithItems extends Order {
  items: OrderItem[]
}

// Request types
export interface CreateOrderRequest {
  // Cart will be automatically converted to order items
  shipping_address_id?: string // If user has saved address
  billing_address_id?: string // If user has saved address
  shipping_address?: AddressSnapshot // Or provide new address
  billing_address?: AddressSnapshot // Or provide new address
  customer_notes?: string
  use_different_billing?: boolean // If false, use shipping address for billing
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus
  admin_notes?: string
}

// Response types
export interface OrderSummary {
  order_number: string
  total: number
  status: OrderStatus
  created_at: string
  item_count: number
}

export interface CheckoutSummary {
  subtotal: number
  tax_amount: number
  shipping_cost: number
  discount_amount: number
  total: number
  item_count: number
}
