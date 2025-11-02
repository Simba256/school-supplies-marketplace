import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"
import type { AddressSnapshot } from "@/types/address.types"
import { sendOrderConfirmationEmail } from "@/lib/email/send-email"

// Tax rate and shipping cost (same as cart)
const TAX_RATE = 0.08 // 8% tax rate
const SHIPPING_COST = 5.99 // Flat shipping cost

// Validation schema
const addressSnapshotSchema = z.object({
  full_name: z.string().min(1),
  address_line1: z.string().min(1),
  address_line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postal_code: z.string().min(1),
  country: z.string().length(2),
  phone: z.string().optional(),
})

const checkoutSchema = z.object({
  shipping_address_id: z.string().uuid().optional(),
  billing_address_id: z.string().uuid().optional(),
  shipping_address: addressSnapshotSchema.optional(),
  billing_address: addressSnapshotSchema.optional(),
  customer_notes: z.string().optional(),
  use_different_billing: z.boolean().default(false),
  // Guest checkout fields
  guest_email: z.string().email().optional(),
  guest_phone: z.string().optional(),
})

/**
 * POST /api/checkout
 * Convert cart to order
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()

    // Check authentication (optional for guest checkout)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Parse and validate request body
    const body = await request.json()
    const validated = checkoutSchema.parse(body)

    // For guest checkout, require email and shipping address
    if (!user) {
      if (!validated.guest_email) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "GUEST_EMAIL_REQUIRED",
              message: "Email is required for guest checkout",
            },
          },
          { status: 400 }
        )
      }
      if (!validated.shipping_address) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "SHIPPING_ADDRESS_REQUIRED",
              message: "Shipping address is required for guest checkout",
            },
          },
          { status: 400 }
        )
      }
    }

    // Get cart with items (for authenticated or guest users)
    let cartQuery = supabase.from("carts").select("id")

    if (user) {
      cartQuery = cartQuery.eq("user_id", user.id)
    } else {
      // For guest users, get cart by session_id from cookie
      const sessionId = request.cookies.get("cart_session")?.value
      if (!sessionId) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "NO_CART_SESSION",
              message: "No cart session found",
            },
          },
          { status: 400 }
        )
      }
      cartQuery = cartQuery.eq("session_id", sessionId)
    }

    const { data: cart } = await cartQuery.single()

    if (!cart) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CART_NOT_FOUND",
            message: "No cart found",
          },
        },
        { status: 404 }
      )
    }

    // Get cart items with product details
    const { data: cartItems } = await supabase
      .from("cart_items")
      .select(
        `
        id,
        product_id,
        quantity,
        price_at_addition,
        product:products (
          id,
          name,
          sku,
          image_url,
          is_active
        )
      `
      )
      .eq("cart_id", cart.id)

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "EMPTY_CART",
            message: "Your cart is empty",
          },
        },
        { status: 400 }
      )
    }

    // Check if all products are still active
    const inactiveProducts = cartItems.filter((item: any) => !item.product?.is_active)
    if (inactiveProducts.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INACTIVE_PRODUCTS",
            message: "Some products in your cart are no longer available",
            details: inactiveProducts.map((item: any) => item.product?.name),
          },
        },
        { status: 400 }
      )
    }

    // Get or construct shipping address
    let shippingAddress: AddressSnapshot
    if (validated.shipping_address_id) {
      if (!user) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "UNAUTHORIZED",
              message: "User must be authenticated to use saved addresses",
            },
          },
          { status: 401 }
        )
      }

      const { data: address } = await supabase
        .from("addresses")
        .select("*")
        .eq("id", validated.shipping_address_id)
        .eq("user_id", user.id)
        .single()

      if (!address) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "ADDRESS_NOT_FOUND",
              message: "Shipping address not found",
            },
          },
          { status: 404 }
        )
      }

      shippingAddress = {
        full_name: address.full_name,
        address_line1: address.address_line1,
        address_line2: address.address_line2,
        city: address.city,
        state: address.state,
        postal_code: address.postal_code,
        country: address.country,
        phone: address.phone,
      }
    } else if (validated.shipping_address) {
      shippingAddress = validated.shipping_address
    } else {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_SHIPPING_ADDRESS",
            message: "Shipping address is required",
          },
        },
        { status: 400 }
      )
    }

    // Get or construct billing address
    let billingAddress: AddressSnapshot
    if (validated.use_different_billing) {
      if (validated.billing_address_id) {
        if (!user) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "UNAUTHORIZED",
                message: "User must be authenticated to use saved addresses",
              },
            },
            { status: 401 }
          )
        }

        const { data: address } = await supabase
          .from("addresses")
          .select("*")
          .eq("id", validated.billing_address_id)
          .eq("user_id", user.id)
          .single()

        if (!address) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "ADDRESS_NOT_FOUND",
                message: "Billing address not found",
              },
            },
            { status: 404 }
          )
        }

        billingAddress = {
          full_name: address.full_name,
          address_line1: address.address_line1,
          address_line2: address.address_line2,
          city: address.city,
          state: address.state,
          postal_code: address.postal_code,
          country: address.country,
          phone: address.phone,
        }
      } else if (validated.billing_address) {
        billingAddress = validated.billing_address
      } else {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "MISSING_BILLING_ADDRESS",
              message: "Billing address is required",
            },
          },
          { status: 400 }
        )
      }
    } else {
      // Use shipping address for billing
      billingAddress = shippingAddress
    }

    // Calculate order totals
    const subtotal = cartItems.reduce(
      (total: number, item: any) => total + item.price_at_addition * item.quantity,
      0
    )
    const taxAmount = subtotal * TAX_RATE
    const shippingCost = SHIPPING_COST
    const total = subtotal + taxAmount + shippingCost

    // Get customer email and phone
    let customerEmail: string
    let customerPhone: string | null

    if (user) {
      // Authenticated user - get from database
      const { data: userData } = await supabase
        .from("users")
        .select("email, phone")
        .eq("id", user.id)
        .single()

      customerEmail = userData?.email || user.email!
      customerPhone = userData?.phone || shippingAddress.phone || null
    } else {
      // Guest user - use provided email
      customerEmail = validated.guest_email!
      customerPhone = validated.guest_phone || shippingAddress.phone || null
    }

    // Generate guest token for guest orders (for secure order viewing)
    let guestToken: string | null = null
    if (!user) {
      // Generate a secure random token (32 bytes = 64 hex characters)
      const tokenBytes = new Uint8Array(32)
      crypto.getRandomValues(tokenBytes)
      guestToken = Array.from(tokenBytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    }

    // Create the order (order_number will be auto-generated by trigger)
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user?.id || null,  // null for guest orders
        order_number: "", // Will be auto-generated by trigger
        status: "pending",
        subtotal: subtotal,
        tax_amount: taxAmount,
        shipping_cost: shippingCost,
        discount_amount: 0,
        total: total,
        shipping_address: shippingAddress,
        billing_address: billingAddress,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        customer_notes: validated.customer_notes || null,
        guest_token: guestToken,
      })
      .select()
      .single()

    if (orderError) {
      console.error("Order creation error:", orderError)
      throw orderError
    }

    // Create order items from cart items
    const orderItems = cartItems.map((item: any) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.product.name,
      product_sku: item.product.sku,
      product_image: item.product.image_url,
      quantity: item.quantity,
      unit_price: item.price_at_addition,
      total_price: item.price_at_addition * item.quantity,
    }))

    const { error: orderItemsError } = await supabase
      .from("order_items")
      .insert(orderItems)

    if (orderItemsError) {
      console.error("Order items creation error:", orderItemsError)
      // Rollback: delete the order
      await supabase.from("orders").delete().eq("id", order.id)
      throw orderItemsError
    }

    // Clear the cart
    await supabase.from("cart_items").delete().eq("cart_id", cart.id)
    await supabase.from("carts").delete().eq("id", cart.id)

    // Fetch the complete order with items
    const { data: completeOrder } = await supabase
      .from("orders")
      .select(
        `
        *,
        items:order_items (*)
      `
      )
      .eq("id", order.id)
      .single()

    // Send order confirmation email
    try {
      let customerName = shippingAddress.full_name

      // For authenticated users, try to get full name from profile
      if (user) {
        const { data: userProfile } = await supabase
          .from("users")
          .select("full_name")
          .eq("id", user.id)
          .single()

        if (userProfile?.full_name) {
          customerName = userProfile.full_name
        }
      }

      await sendOrderConfirmationEmail({
        to: order.customer_email,
        orderId: order.id,
        orderNumber: order.order_number,
        customerName: customerName,
        orderDate: new Date(order.created_at).toLocaleDateString(),
        items: orderItems.map((item: any) => ({
          name: item.product_name,
          quantity: item.quantity,
          price: item.unit_price,
        })),
        subtotal: order.subtotal,
        tax: order.tax_amount,
        shipping: order.shipping_cost,
        total: order.total,
        shippingAddress: {
          full_name: shippingAddress.full_name,
          address_line1: shippingAddress.address_line1,
          address_line2: shippingAddress.address_line2 || undefined,
          city: shippingAddress.city,
          state: shippingAddress.state,
          postal_code: shippingAddress.postal_code,
        },
        guestToken: order.guest_token,
      })
    } catch (emailError) {
      // Log email error but don't fail the order
      console.error("Failed to send order confirmation email:", emailError)
    }

    return NextResponse.json(
      {
        success: true,
        data: completeOrder,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Checkout error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: error.errors[0]?.message || "Invalid input",
            details: error.errors,
          },
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to process checkout",
        },
      },
      { status: 500 }
    )
  }
}
