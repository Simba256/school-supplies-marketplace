import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/auth/auth-helpers"
import { createServerClient } from "@/lib/supabase/server"
import { Container } from "@/components/layout/container"
import { PageHeader } from "@/components/ui/page-header"
import { ProductForm } from "@/components/features/admin/product-form"

export default async function NewProductPage() {
  const user = await requireAdmin()

  if (!user) {
    redirect("/auth/login")
  }

  const supabase = await createServerClient()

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
          title="Create Product"
          description="Add a new product to your catalog"
        />

        <div className="mt-8">
          <ProductForm categories={categories || []} />
        </div>
      </Container>
    </div>
  )
}
