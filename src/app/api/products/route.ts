import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { createProductSchema, productFiltersSchema } from "@/lib/validations/product"
import { requireAdmin } from "@/lib/auth/auth-helpers"

// GET /api/products - List products with filters and pagination
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const filters = productFiltersSchema.parse(Object.fromEntries(searchParams))

    const supabase = await createServerClient()

    // Start building the query
    let query = supabase
      .from("products")
      .select("*, category:categories(id, name, slug)", { count: "exact" })
      .is("deleted_at", null)
      .eq("is_active", true)

    // Apply filters
    if (filters.category_id) {
      query = query.eq("category_id", filters.category_id)
    }

    if (filters.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`
      )
    }

    if (filters.min_price !== undefined) {
      query = query.gte("price", filters.min_price)
    }

    if (filters.max_price !== undefined) {
      query = query.lte("price", filters.max_price)
    }

    if (filters.is_featured !== undefined) {
      query = query.eq("is_featured", filters.is_featured)
    }

    // Apply sorting
    const sortColumn = filters.sort_by || "created_at"
    const sortAscending = filters.sort_order === "asc"
    query = query.order(sortColumn, { ascending: sortAscending })

    // Apply pagination
    const page = Number(filters.page) || 1
    const limit = Number(filters.limit) || 20
    const from = (page - 1) * limit
    const to = from + limit - 1

    query = query.range(from, to)

    const { data: products, error, count } = await query

    if (error) {
      console.error("Error fetching products:", error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DATABASE_ERROR",
            message: "Failed to fetch products",
            details: error.message,
          },
        },
        { status: 500 }
      )
    }

    const totalPages = count ? Math.ceil(count / limit) : 0

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages,
      },
    })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid filter parameters",
            details: error,
          },
        },
        { status: 400 }
      )
    }

    console.error("Unexpected error in GET /api/products:", error)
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

// POST /api/products - Create a new product (admin only)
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
    const validated = createProductSchema.parse(body)

    // Auto-generate SKU from slug if not provided
    const sku = validated.sku || validated.slug.toUpperCase()

    const supabase = await createServerClient()

    // Check if slug already exists
    const { data: existingSlug } = await supabase
      .from("products")
      .select("id")
      .eq("slug", validated.slug)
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

    // Check if SKU already exists
    const { data: existingSku } = await supabase
      .from("products")
      .select("id")
      .eq("sku", sku)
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

    const { data: product, error } = await supabase
      .from("products")
      .insert([
        {
          ...validated,
          sku, // Use auto-generated SKU
          created_by: user.id,
          updated_by: user.id,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Error creating product:", error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DATABASE_ERROR",
            message: "Failed to create product",
            details: error.message,
          },
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: product,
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

    console.error("Unexpected error in POST /api/products:", error)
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
