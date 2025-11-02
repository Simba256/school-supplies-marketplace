import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { z } from "zod"
import { v4 as uuidv4 } from "uuid"

const addToCartSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().int().positive().default(1),
})

// POST /api/cart/items - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const body = await request.json()

    // Validate input
    const validated = addToCartSchema.parse(body)

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Get or create session ID for guest users
    let sessionId = request.cookies.get("cart_session")?.value
    if (!user && !sessionId) {
      sessionId = uuidv4()
    }

    // Fetch product to get current price
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, price, is_active")
      .eq("id", validated.product_id)
      .single()

    if (productError || !product) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PRODUCT_NOT_FOUND",
            message: "Product not found",
          },
        },
        { status: 404 }
      )
    }

    if (!product.is_active) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PRODUCT_INACTIVE",
            message: "Product is not available",
          },
        },
        { status: 400 }
      )
    }

    // Find or create cart
    let cartQuery = supabase.from("carts").select("*")

    if (user) {
      cartQuery = cartQuery.eq("user_id", user.id)
    } else if (sessionId) {
      cartQuery = cartQuery.eq("session_id", sessionId)
    }

    const { data: existingCart } = await cartQuery.maybeSingle()

    let cart
    if (existingCart) {
      cart = existingCart
    } else {
      // Create new cart
      const { data: newCart, error: cartError } = await supabase
        .from("carts")
        .insert({
          user_id: user?.id || null,
          session_id: user ? null : sessionId,
        })
        .select()
        .single()

      if (cartError) {
        console.error("Error creating cart:", cartError)
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "CART_CREATE_ERROR",
              message: "Failed to create cart",
            },
          },
          { status: 500 }
        )
      }

      cart = newCart
    }

    // Check if item already exists in cart
    const { data: existingItem } = await supabase
      .from("cart_items")
      .select("*")
      .eq("cart_id", cart.id)
      .eq("product_id", validated.product_id)
      .maybeSingle()

    if (existingItem) {
      // Update quantity
      const { data: updatedItem, error: updateError } = await supabase
        .from("cart_items")
        .update({
          quantity: existingItem.quantity + validated.quantity,
        })
        .eq("id", existingItem.id)
        .select(
          `
          *,
          product:products(id, name, slug, price, image_url, is_active)
        `
        )
        .single()

      if (updateError) {
        console.error("Error updating cart item:", updateError)
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "CART_UPDATE_ERROR",
              message: "Failed to update cart item",
            },
          },
          { status: 500 }
        )
      }

      const response = NextResponse.json({
        success: true,
        data: {
          cart,
          item: updatedItem,
        },
      })

      // Set session cookie for guest users
      if (!user && sessionId) {
        response.cookies.set("cart_session", sessionId, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 30, // 30 days
        })
      }

      return response
    }

    // Add new item to cart
    const { data: newItem, error: itemError } = await supabase
      .from("cart_items")
      .insert({
        cart_id: cart.id,
        product_id: validated.product_id,
        quantity: validated.quantity,
        price_at_addition: product.price,
      })
      .select(
        `
        *,
        product:products(id, name, slug, price, image_url, is_active)
      `
      )
      .single()

    if (itemError) {
      console.error("Error adding cart item:", itemError)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CART_ITEM_ADD_ERROR",
            message: "Failed to add item to cart",
          },
        },
        { status: 500 }
      )
    }

    const response = NextResponse.json(
      {
        success: true,
        data: {
          cart,
          item: newItem,
        },
      },
      { status: 201 }
    )

    // Set session cookie for guest users
    if (!user && sessionId) {
      response.cookies.set("cart_session", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
    }

    return response
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request data",
            details: error.errors,
          },
        },
        { status: 400 }
      )
    }

    console.error("Cart items POST error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred",
        },
      },
      { status: 500 }
    )
  }
}
