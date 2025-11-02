import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { createCategorySchema } from "@/lib/validations/category"
import { requireAdmin } from "@/lib/auth/auth-helpers"

// GET /api/categories - List all active categories
export async function GET() {
  try {
    const supabase = await createServerClient()

    const { data: categories, error } = await supabase
      .from("categories")
      .select("*")
      .is("deleted_at", null)
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true })

    if (error) {
      console.error("Error fetching categories:", error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DATABASE_ERROR",
            message: "Failed to fetch categories",
            details: error.message,
          },
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: categories,
    })
  } catch (error) {
    console.error("Unexpected error in GET /api/categories:", error)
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

// POST /api/categories - Create a new category (admin only)
export async function POST(request: NextRequest) {
  try {
    // Check if user is admin
    const user = await requireAdmin()
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Admin access required",
          },
        },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validated = createCategorySchema.parse(body)

    const supabase = await createServerClient()

    // Check if slug already exists
    const { data: existing } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", validated.slug)
      .single()

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DUPLICATE_SLUG",
            message: "A category with this slug already exists",
          },
        },
        { status: 400 }
      )
    }

    const { data: category, error } = await supabase
      .from("categories")
      .insert([validated])
      .select()
      .single()

    if (error) {
      console.error("Error creating category:", error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DATABASE_ERROR",
            message: "Failed to create category",
            details: error.message,
          },
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: category,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input data",
            details: error,
          },
        },
        { status: 400 }
      )
    }

    console.error("Unexpected error in POST /api/categories:", error)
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
