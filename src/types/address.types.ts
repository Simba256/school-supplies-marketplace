/**
 * Address Types
 * Database schema for user shipping and billing addresses
 */

export type AddressType = "shipping" | "billing" | "both"

export interface Address {
  id: string
  user_id: string
  type: AddressType
  full_name: string
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  phone: string | null
  is_default: boolean
  created_at: string
  updated_at: string
}

// Request types
export interface CreateAddressRequest {
  type: AddressType
  full_name: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  postal_code: string
  country?: string
  phone?: string
  is_default?: boolean
}

export interface UpdateAddressRequest {
  type?: AddressType
  full_name?: string
  address_line1?: string
  address_line2?: string
  city?: string
  state?: string
  postal_code?: string
  country?: string
  phone?: string
  is_default?: boolean
}

// For storing address snapshots in orders
export interface AddressSnapshot {
  full_name: string
  address_line1: string
  address_line2?: string | null
  city: string
  state: string
  postal_code: string
  country: string
  phone?: string | null
}
