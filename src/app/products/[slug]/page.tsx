import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Package } from "lucide-react"
import { Container } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { createServerClient } from "@/lib/supabase/server"
import { AddToCartButton } from "@/components/features/cart/add-to-cart-button"
import { Button } from "@/components/ui/button"

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createServerClient()

  // Fetch product by slug
  const { data: product, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .is("deleted_at", null)
    .single()

  if (error || !product) {
    notFound()
  }

  return (
    <div className="py-8">
      <Container>
        <div className="mb-6">
          <Link href="/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Product Image */}
          <div>
            {product.image_url ? (
              <div className="relative aspect-square w-full overflow-hidden rounded-lg border bg-muted">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            ) : (
              <div className="flex aspect-square w-full items-center justify-center rounded-lg border bg-muted">
                <Package className="h-24 w-24 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Product Details */}
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold">{product.name}</h1>
                {product.category && (
                  <Link href={`/products?category=${product.category.slug}`}>
                    <Badge variant="secondary" className="mt-2 cursor-pointer hover:bg-secondary/80">
                      {product.category.name}
                    </Badge>
                  </Link>
                )}
              </div>
              {product.is_featured && (
                <Badge>Featured</Badge>
              )}
            </div>

            <div className="mt-4">
              <p className="text-4xl font-bold">${product.price.toFixed(2)}</p>
            </div>

            <Separator className="my-6" />

            {product.description && (
              <div className="mb-6">
                <h2 className="mb-2 text-lg font-semibold">Description</h2>
                <p className="text-muted-foreground">{product.description}</p>
              </div>
            )}

            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">SKU</span>
                    <span className="font-mono">{product.sku}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant="outline">In Stock</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="mt-6">
              <AddToCartButton productId={product.id} />
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
