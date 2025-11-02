import { redirect } from "next/navigation"
import { notFound } from "next/navigation"
import { requireAdmin } from "@/lib/auth/auth-helpers"
import { createServerClient } from "@/lib/supabase/server"
import { Container } from "@/components/layout/container"
import { PageHeader } from "@/components/ui/page-header"
import { ProductForm } from "@/components/features/admin/product-form"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireAdmin()

  if (!user) {
    redirect("/auth/login")
  }

  const { id } = await params
  const supabase = await createServerClient()

  // Fetch the product
  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .single()

  if (error || !product) {
    notFound()
  }

  // Fetch categories for the form
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .is("deleted_at", null)
    .eq("is_active", true)
    .order("name", { ascending: true })

  return (
    <div className="py-8">
      <Container>
        <PageHeader
          title="Edit Product"
          description={`Editing: ${product.name}`}
        />

        <div className="mt-8">
          <ProductForm product={product} categories={categories || []} />
        </div>
      </Container>
    </div>
  )
}
