import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

/**
 * POST /api/addresses/[id]/set-default
 * Set an address as the default address
 */
export async function POST(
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
            message: "You must be logged in to set a default address",
          },
        },
        { status: 401 }
      )
    }

    // Verify the address belongs to the user
    const { data: existingAddress } = await supabase
      .from("addresses")
      .select("id, user_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (!existingAddress) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Address not found",
          },
        },
        { status: 404 }
      )
    }

    // Unset all other default addresses for this user
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id)
      .eq("is_default", true)

    // Set this address as default
    const { data: updatedAddress, error } = await supabase
      .from("addresses")
      .update({ is_default: true })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: updatedAddress,
    })
  } catch (error: any) {
    console.error("Set default address error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to set default address",
        },
      },
      { status: 500 }
    )
  }
}
