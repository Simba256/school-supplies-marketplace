import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createServerClient } from "@/lib/supabase/server"

// Validation schemas
const createAddressSchema = z.object({
  type: z.enum(["shipping", "billing", "both"]),
  full_name: z.string().min(1, "Full name is required"),
  address_line1: z.string().min(1, "Address line 1 is required"),
  address_line2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  postal_code: z.string().min(1, "Postal code is required"),
  country: z.string().length(2).default("US"),
  phone: z.string().optional(),
  is_default: z.boolean().default(false),
})

/**
 * GET /api/addresses
 * Get all addresses for the authenticated user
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
            message: "You must be logged in to view addresses",
          },
        },
        { status: 401 }
      )
    }

    // Fetch user's addresses
    const { data: addresses, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: addresses || [],
    })
  } catch (error: any) {
    console.error("Get addresses error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to fetch addresses",
        },
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/addresses
 * Create a new address for the authenticated user
 */
export async function POST(request: NextRequest) {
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
            message: "You must be logged in to create an address",
          },
        },
        { status: 401 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validated = createAddressSchema.parse(body)

    // If this is being set as default, unset other defaults
    if (validated.is_default) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id)
        .eq("is_default", true)
    }

    // Create the new address
    const { data: newAddress, error } = await supabase
      .from("addresses")
      .insert({
        user_id: user.id,
        type: validated.type,
        full_name: validated.full_name,
        address_line1: validated.address_line1,
        address_line2: validated.address_line2 || null,
        city: validated.city,
        state: validated.state,
        postal_code: validated.postal_code,
        country: validated.country,
        phone: validated.phone || null,
        is_default: validated.is_default,
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(
      {
        success: true,
        data: newAddress,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Create address error:", error)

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
          message: "Failed to create address",
        },
      },
      { status: 500 }
    )
  }
}
