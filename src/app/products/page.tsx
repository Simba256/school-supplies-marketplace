import Link from "next/link"
import Image from "next/image"
import { Package } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/empty-state"
import { createServerClient } from "@/lib/supabase/server"

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>
}) {
  const supabase = await createServerClient()
  const { search, category } = await searchParams

  // Build query
  let query = supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("is_active", true)
    .is("deleted_at", null)

  // Add search filter if provided
  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
  }

  // Fetch products first to get category filter later
  const { data: products } = await query.order("created_at", { ascending: false })

  // Filter by category slug on the client side (since we need to join through category relation)
  const filteredProducts = category
    ? products?.filter((p: any) => p.category?.slug === category)
    : products

  // Fetch categories for filter
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("name", { ascending: true })

  // Find active category for display
  const activeCategory = category
    ? categories?.find((c) => c.slug === category)
    : null

  return (
    <div className="py-8">
      <Container>
        <div className="mb-8">
          <h1 className="text-4xl font-bold">
            {search
              ? `Search Results for "${search}"`
              : activeCategory
              ? activeCategory.name
              : "All Products"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {search
              ? `Found ${filteredProducts?.length || 0} ${filteredProducts?.length === 1 ? "product" : "products"}`
              : activeCategory && activeCategory.description
              ? activeCategory.description
              : "Browse our complete collection of school supplies"}
          </p>
        </div>

        {/* Categories Filter */}
        {categories && categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <Link href="/products">
              <Badge
                variant={!category ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              >
                All Products
              </Badge>
            </Link>
            {categories.map((cat) => (
              <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                <Badge
                  variant={category === cat.slug ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                >
                  {cat.name}
                </Badge>
              </Link>
            ))}
          </div>
        )}

        {/* Products Grid */}
        {!filteredProducts || filteredProducts.length === 0 ? (
          <EmptyState
            icon={Package}
            title={category ? "No products in this category" : "No products yet"}
            description="Check back soon for new products!"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product: any) => (
              <Link key={product.id} href={`/products/${product.slug}`}>
                <Card className="h-full overflow-hidden transition-shadow hover:shadow-lg">
                  {product.image_url ? (
                    <div className="relative h-48 w-full overflow-hidden bg-muted">
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center bg-muted">
                      <Package className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="line-clamp-1">{product.name}</CardTitle>
                      {product.is_featured && (
                        <Badge variant="secondary">Featured</Badge>
                      )}
                    </div>
                    {product.category && (
                      <p className="text-xs text-muted-foreground">
                        {product.category.name}
                      </p>
                    )}
                    <CardDescription className="line-clamp-2">
                      {product.description || "Quality school supply"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">${product.price.toFixed(2)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </div>
  )
}
