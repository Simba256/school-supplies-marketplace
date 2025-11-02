import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Package, School, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Container } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { createServerClient } from "@/lib/supabase/server"

const features = [
  {
    icon: Package,
    title: "Wide Selection",
    description: "Browse thousands of school supplies from trusted brands for all grade levels.",
  },
  {
    icon: ShoppingBag,
    title: "Easy Ordering",
    description: "Simple checkout process with multiple payment options and fast delivery.",
  },
  {
    icon: School,
    title: "Bulk Orders for Schools",
    description: "Special pricing and streamlined ordering for educational institutions.",
  },
]

export default async function Home() {
  const supabase = await createServerClient()

  // Fetch featured products
  const { data: featuredProducts } = await supabase
    .from("products")
    .select("*")
    .eq("is_featured", true)
    .eq("is_active", true)
    .is("deleted_at", null)
    .limit(6)

  // Fetch categories
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("display_order", { ascending: true })
    .limit(6)
  return (
    <>
      {/* Hero Section */}
      <section className="border-b bg-muted/30 py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Everything You Need for School
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Shop quality school supplies for students, teachers, and educational institutions.
              From basic stationery to complete grade-specific bundles.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link href="/products">
                <Button size="lg">
                  Browse Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/categories">
                <Button size="lg" variant="outline">
                  View Categories
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Categories Section */}
      {categories && categories.length > 0 && (
        <section className="py-16">
          <Container>
            <div className="mb-8">
              <h2 className="text-3xl font-bold">Shop by Category</h2>
              <p className="mt-2 text-muted-foreground">
                Find exactly what you need
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link key={category.id} href={`/products?category=${category.slug}`}>
                  <Card className="h-full transition-colors hover:bg-muted/50">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        {category.name}
                        <ArrowRight className="h-4 w-4" />
                      </CardTitle>
                      {category.description && (
                        <CardDescription>{category.description}</CardDescription>
                      )}
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link href="/products">
                <Button variant="outline">View All Products</Button>
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Featured Products Section */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="border-t py-16">
          <Container>
            <div className="mb-8">
              <h2 className="text-3xl font-bold">Featured Products</h2>
              <p className="mt-2 text-muted-foreground">
                Hand-picked items just for you
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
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
                      <div className="flex items-start justify-between">
                        <CardTitle className="line-clamp-1">{product.name}</CardTitle>
                        <Badge>Featured</Badge>
                      </div>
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
          </Container>
        </section>
      )}

      {/* Features Section */}
      <section className="border-t py-16">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/30 py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
            <p className="mt-4 text-muted-foreground">
              Create an account to start shopping or browse our catalog as a guest.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link href="/auth/register">
                <Button size="lg">Create Account</Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline">
                  Continue as Guest
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
