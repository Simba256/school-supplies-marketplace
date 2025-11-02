import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

/**
 * GET /api/orders
 * Get all orders for the authenticated user
 */
export async function GET(request: NextRequest) {
  try {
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
            message: "You must be logged in to view orders",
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

    // Fetch orders based on role
    let ordersQuery = supabase
      .from("orders")
      .select(
        `
        id,
        order_number,
        status,
        subtotal,
        tax_amount,
        shipping_cost,
        discount_amount,
        total,
        customer_email,
        created_at,
        updated_at
      `
      )
      .order("created_at", { ascending: false })

    // If not admin, only show user's own orders
    if (!isAdmin) {
      ordersQuery = ordersQuery.eq("user_id", user.id)
    }

    const { data: orders, error } = await ordersQuery

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: orders || [],
    })
  } catch (error: any) {
    console.error("Get orders error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to fetch orders",
        },
      },
      { status: 500 }
    )
  }
}
