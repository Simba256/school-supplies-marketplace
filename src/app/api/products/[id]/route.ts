import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { updateProductSchema } from "@/lib/validations/product"
import { requireAdmin } from "@/lib/auth/auth-helpers"

// GET /api/products/[id] - Get a single product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()

    const { data: product, error } = await supabase
      .from("products")
      .select("*, category:categories(id, name, slug)")
      .eq("id", id)
      .is("deleted_at", null)
      .single()

    if (error || !product) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Product not found",
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: product,
    })
  } catch (error) {
    console.error("Unexpected error in GET /api/products/[id]:", error)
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

// PUT /api/products/[id] - Update a product (admin only)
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
    const validated = updateProductSchema.parse(body)

    const supabase = await createServerClient()

    // If slug is being updated, check if it already exists
    if (validated.slug) {
      const { data: existingSlug } = await supabase
        .from("products")
        .select("id")
        .eq("slug", validated.slug)
        .neq("id", id)
        .single()

      if (existingSlug) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "DUPLICATE_SLUG",
              message: "A product with this slug already exists",
            },
          },
          { status: 400 }
        )
      }
    }

    // If SKU is being updated, check if it already exists
    if (validated.sku) {
      const { data: existingSku } = await supabase
        .from("products")
        .select("id")
        .eq("sku", validated.sku)
        .neq("id", id)
        .single()

      if (existingSku) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "DUPLICATE_SKU",
              message: "A product with this SKU already exists",
            },
          },
          { status: 400 }
        )
      }
    }

    const { data: product, error } = await supabase
      .from("products")
      .update({
        ...validated,
        updated_by: user.id,
      })
      .eq("id", id)
      .select()
      .single()

    if (error || !product) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Product not found or update failed",
            details: error?.message,
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: product,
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

    console.error("Unexpected error in PUT /api/products/[id]:", error)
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

// DELETE /api/products/[id] - Soft delete a product (admin only)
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
    const { data: product, error } = await supabase
      .from("products")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error || !product) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Product not found",
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    })
  } catch (error) {
    console.error("Unexpected error in DELETE /api/products/[id]:", error)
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
