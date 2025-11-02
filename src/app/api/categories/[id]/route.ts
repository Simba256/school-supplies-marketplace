import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { updateCategorySchema } from "@/lib/validations/category"
import { requireAdmin } from "@/lib/auth/auth-helpers"

// GET /api/categories/[id] - Get a single category
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()

    const { data: category, error } = await supabase
      .from("categories")
      .select("*")
      .eq("id", id)
      .is("deleted_at", null)
      .single()

    if (error || !category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Category not found",
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: category,
    })
  } catch (error) {
    console.error("Unexpected error in GET /api/categories/[id]:", error)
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

// PUT /api/categories/[id] - Update a category (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params
    const body = await request.json()
    const validated = updateCategorySchema.parse(body)

    const supabase = await createServerClient()

    // If slug is being updated, check if it already exists
    if (validated.slug) {
      const { data: existing } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", validated.slug)
        .neq("id", id)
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
    }

    const { data: category, error } = await supabase
      .from("categories")
      .update(validated)
      .eq("id", id)
      .select()
      .single()

    if (error || !category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Category not found or update failed",
            details: error?.message,
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: category,
    })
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

    console.error("Unexpected error in PUT /api/categories/[id]:", error)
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

// DELETE /api/categories/[id] - Soft delete a category (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params
    const supabase = await createServerClient()

    // Soft delete by setting deleted_at
    const { data: category, error } = await supabase
      .from("categories")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error || !category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Category not found",
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    })
  } catch (error) {
    console.error("Unexpected error in DELETE /api/categories/[id]:", error)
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
