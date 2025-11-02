import { z } from "zod"

// Category validation schemas
export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(100),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  description: z.string().optional().nullable(),
  parent_id: z.string().uuid().nullable().optional(),
  image_url: z.string().url().optional().nullable(),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
})

export const updateCategorySchema = createCategorySchema.partial()

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
