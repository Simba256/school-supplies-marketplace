import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"

// Validation schema for order status update
const updateOrderSchema = z.object({
  status: z.enum(["pending", "processing", "packed", "shipped", "delivered", "cancelled"]),
  admin_notes: z.string().optional(),
})

/**
 * GET /api/orders/[id]
 * Get a specific order with items
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You must be logged in to view this order",
          },
        },
        { status: 401 }
      )
    }

    // Get user's role to check if admin
    const { data: userData } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = userData?.role === "admin"

    // Fetch the order with items
    const { data: order, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        items:order_items (*)
      `
      )
      .eq("id", id)
      .single()

    if (error || !order) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Order not found",
          },
        },
        { status: 404 }
      )
    }

    // Verify access: user must own the order or be an admin
    if (!isAdmin && order.user_id !== user.id) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "You do not have permission to view this order",
          },
        },
        { status: 403 }
      )
    }

    return NextResponse.json({
      success: true,
      data: order,
    })
  } catch (error: any) {
    console.error("Get order error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to fetch order",
        },
      },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/orders/[id]
 * Update order status (admin only)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You must be logged in to update this order",
          },
        },
        { status: 401 }
      )
    }

    // Check if user is admin
    const { data: userData } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single()

    if (userData?.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "Only admins can update orders",
          },
        },
        { status: 403 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validated = updateOrderSchema.parse(body)

    // Check if order exists
    const { data: existingOrder } = await supabase
      .from("orders")
      .select("id")
      .eq("id", id)
      .single()

    if (!existingOrder) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Order not found",
          },
        },
        { status: 404 }
      )
    }

    // Update the order
    const updateData: any = {
      status: validated.status,
    }

    if (validated.admin_notes !== undefined) {
      updateData.admin_notes = validated.admin_notes
    }

    // Set completed_at or cancelled_at based on status
    if (validated.status === "delivered") {
      updateData.completed_at = new Date().toISOString()
    } else if (validated.status === "cancelled") {
      updateData.cancelled_at = new Date().toISOString()
    }

    const { data: updatedOrder, error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", id)
      .select(
        `
        *,
        items:order_items (*)
      `
      )
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: updatedOrder,
    })
  } catch (error: any) {
    console.error("Update order error:", error)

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
          message: "Failed to update order",
        },
      },
      { status: 500 }
    )
  }
}
