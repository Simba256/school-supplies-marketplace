import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

// GET /api/cart - Get current user's cart
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Get session ID from cookie for guest users
    const sessionId = request.cookies.get("cart_session")?.value

    if (!user && !sessionId) {
      return NextResponse.json({
        success: true,
        data: {
          cart: null,
          items: [],
        },
      })
    }

    // Find cart by user_id or session_id
    let cartQuery = supabase.from("carts").select("*")

    if (user) {
      cartQuery = cartQuery.eq("user_id", user.id)
    } else if (sessionId) {
      cartQuery = cartQuery.eq("session_id", sessionId)
    }

    const { data: cart, error: cartError } = await cartQuery.single()

    if (cartError && cartError.code !== "PGRST116") {
      // PGRST116 = no rows returned
      console.error("Error fetching cart:", cartError)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CART_FETCH_ERROR",
            message: "Failed to fetch cart",
          },
        },
        { status: 500 }
      )
    }

    // If no cart exists, return empty cart
    if (!cart) {
      return NextResponse.json({
        success: true,
        data: {
          cart: null,
          items: [],
        },
      })
    }

    // Fetch cart items with product details
    const { data: items, error: itemsError } = await supabase
      .from("cart_items")
      .select(
        `
        *,
        product:products(id, name, slug, price, image_url, is_active)
      `
      )
      .eq("cart_id", cart.id)

    if (itemsError) {
      console.error("Error fetching cart items:", itemsError)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CART_ITEMS_FETCH_ERROR",
            message: "Failed to fetch cart items",
          },
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        cart,
        items: items || [],
      },
    })
  } catch (error) {
    console.error("Cart GET error:", error)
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
