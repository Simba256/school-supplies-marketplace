import { z } from "zod"

// Product validation schemas
export const createProductSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  name: z.string().min(1, "Product name is required").max(255),
  slug: z.string().min(1, "Slug is required").max(255),
  description: z.string().optional().nullable(),
  sku: z.string().max(100).optional(), // Auto-generated from slug if not provided
  price: z.number().positive("Price must be positive"),
  image_url: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
})

export const updateProductSchema = createProductSchema.partial()

export const productFiltersSchema = z.object({
  category_id: z.string().uuid().optional(),
  search: z.string().optional(),
  min_price: z.string().transform(Number).pipe(z.number().positive()).optional(),
  max_price: z.string().transform(Number).pipe(z.number().positive()).optional(),
  is_featured: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  sort_by: z.enum(["name", "price", "created_at"]).default("created_at"),
  sort_order: z.enum(["asc", "desc"]).default("desc"),
  page: z.string().transform(Number).pipe(z.number().positive()).default("1"),
  limit: z.string().transform(Number).pipe(z.number().positive().max(100)).default("20"),
})

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type ProductFiltersInput = z.infer<typeof productFiltersSchema>
