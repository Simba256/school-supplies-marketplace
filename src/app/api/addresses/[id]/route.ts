import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"

// Validation schema for updates
const updateAddressSchema = z.object({
  type: z.enum(["shipping", "billing", "both"]).optional(),
  full_name: z.string().min(1).optional(),
  address_line1: z.string().min(1).optional(),
  address_line2: z.string().optional(),
  city: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  postal_code: z.string().min(1).optional(),
  country: z.string().length(2).optional(),
  phone: z.string().optional(),
  is_default: z.boolean().optional(),
})

/**
 * GET /api/addresses/[id]
 * Get a specific address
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
            message: "You must be logged in to view this address",
          },
        },
        { status: 401 }
      )
    }

    // Fetch the address
    const { data: address, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error || !address) {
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

    return NextResponse.json({
      success: true,
      data: address,
    })
  } catch (error: any) {
    console.error("Get address error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to fetch address",
        },
      },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/addresses/[id]
 * Update a specific address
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
            message: "You must be logged in to update this address",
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

    // Parse and validate request body
    const body = await request.json()
    const validated = updateAddressSchema.parse(body)

    // If this is being set as default, unset other defaults
    if (validated.is_default) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id)
        .eq("is_default", true)
        .neq("id", id)
    }

    // Update the address
    const { data: updatedAddress, error } = await supabase
      .from("addresses")
      .update({
        ...(validated.type && { type: validated.type }),
        ...(validated.full_name && { full_name: validated.full_name }),
        ...(validated.address_line1 && { address_line1: validated.address_line1 }),
        ...(validated.address_line2 !== undefined && {
          address_line2: validated.address_line2 || null,
        }),
        ...(validated.city && { city: validated.city }),
        ...(validated.state && { state: validated.state }),
        ...(validated.postal_code && { postal_code: validated.postal_code }),
        ...(validated.country && { country: validated.country }),
        ...(validated.phone !== undefined && { phone: validated.phone || null }),
        ...(validated.is_default !== undefined && { is_default: validated.is_default }),
      })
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
    console.error("Update address error:", error)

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
          message: "Failed to update address",
        },
      },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/addresses/[id]
 * Delete a specific address
 */
export async function DELETE(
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
            message: "You must be logged in to delete this address",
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

    // Delete the address
    const { error } = await supabase.from("addresses").delete().eq("id", id)

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: { id },
    })
  } catch (error: any) {
    console.error("Delete address error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to delete address",
        },
      },
      { status: 500 }
    )
  }
}
