import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

/**
 * GET /api/guest-order?token=xxx
 * Get order details using guest token
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const token = searchParams.get("token")

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_TOKEN",
            message: "Guest token is required",
          },
        },
        { status: 400 }
      )
    }

    const supabase = await createServerClient()

    // Fetch order by guest token
    const { data: order, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        items:order_items (*)
      `
      )
      .eq("guest_token", token)
      .single()

    if (error || !order) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ORDER_NOT_FOUND",
            message: "Order not found or link has expired",
          },
        },
        { status: 404 }
      )
    }

    // Don't expose the guest token in the response
    const { guest_token, ...orderWithoutToken } = order

    return NextResponse.json(
      {
        success: true,
        data: orderWithoutToken,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Guest order fetch error:", error)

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
