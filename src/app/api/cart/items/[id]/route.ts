import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { z } from "zod"

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive(),
})

// PUT /api/cart/items/[id] - Update cart item quantity
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()
    const body = await request.json()

    // Validate input
    const validated = updateCartItemSchema.parse(body)

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const sessionId = request.cookies.get("cart_session")?.value

    if (!user && !sessionId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "No cart session found",
          },
        },
        { status: 401 }
      )
    }

    // Verify the cart item belongs to the user's cart
    const { data: cartItem, error: fetchError } = await supabase
      .from("cart_items")
      .select("*, cart:carts(*)")
      .eq("id", id)
      .single()

    if (fetchError || !cartItem) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ITEM_NOT_FOUND",
            message: "Cart item not found",
          },
        },
        { status: 404 }
      )
    }

    // Check ownership
    const cart = cartItem.cart as any
    if (
      (user && cart.user_id !== user.id) ||
      (!user && cart.session_id !== sessionId)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "Not authorized to update this cart item",
          },
        },
        { status: 403 }
      )
    }

    // Update the item
    const { data: updatedItem, error: updateError } = await supabase
      .from("cart_items")
      .update({ quantity: validated.quantity })
      .eq("id", id)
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
            code: "UPDATE_ERROR",
            message: "Failed to update cart item",
          },
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: updatedItem,
    })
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

    console.error("Cart item PUT error:", error)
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

// DELETE /api/cart/items/[id] - Remove cart item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const sessionId = request.cookies.get("cart_session")?.value

    if (!user && !sessionId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "No cart session found",
          },
        },
        { status: 401 }
      )
    }

    // Verify the cart item belongs to the user's cart
    const { data: cartItem, error: fetchError } = await supabase
      .from("cart_items")
      .select("*, cart:carts(*)")
      .eq("id", id)
      .single()

    if (fetchError || !cartItem) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ITEM_NOT_FOUND",
            message: "Cart item not found",
          },
        },
        { status: 404 }
      )
    }

    // Check ownership
    const cart = cartItem.cart as any
    if (
      (user && cart.user_id !== user.id) ||
      (!user && cart.session_id !== sessionId)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "Not authorized to delete this cart item",
          },
        },
        { status: 403 }
      )
    }

    // Delete the item
    const { error: deleteError } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", id)

    if (deleteError) {
      console.error("Error deleting cart item:", deleteError)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DELETE_ERROR",
            message: "Failed to delete cart item",
          },
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: { id },
    })
  } catch (error) {
    console.error("Cart item DELETE error:", error)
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
