"use client"

import Link from "next/link"
import Image from "next/image"
import { ShoppingCart, Minus, Plus, Trash2, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/hooks/use-cart"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export function CartDrawer() {
  const {
    items,
    isOpen,
    isLoading,
    summary,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useCart()

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Shopping Cart</SheetTitle>
          <SheetDescription>
            {items.length === 0
              ? "Your cart is empty"
              : `${summary.itemCount} ${summary.itemCount === 1 ? "item" : "items"} in your cart`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center space-y-4">
            <Package className="h-24 w-24 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Your cart is empty</p>
            <Button asChild onClick={closeCart}>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto">
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    {/* Product Image */}
                    <div className="relative h-20 w-20 overflow-hidden rounded-md border">
                      {item.product?.image_url ? (
                        <Image
                          src={item.product.image_url}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted">
                          <Package className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex flex-1 flex-col">
                      <Link
                        href={`/products/${item.product?.slug}`}
                        onClick={closeCart}
                        className="text-sm font-medium hover:underline"
                      >
                        {item.product?.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        ${item.price_at_addition.toFixed(2)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="mt-2 flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          disabled={isLoading}
                          onClick={() => {
                            if (item.quantity === 1) {
                              removeFromCart(item.id)
                            } else {
                              updateQuantity(item.id, item.quantity - 1)
                            }
                          }}
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="h-3 w-3" />
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </Button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          disabled={isLoading}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Item Total */}
                    <div className="flex flex-col items-end">
                      <p className="text-sm font-medium">
                        ${(item.price_at_addition * item.quantity).toFixed(2)}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-8 text-destructive hover:text-destructive"
                        disabled={isLoading}
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Cart Summary */}
            <div className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>${summary.shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (estimated)</span>
                  <span>${summary.tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-medium">
                  <span>Total</span>
                  <span>${summary.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Buttons */}
              <div className="space-y-2">
                <Button asChild className="w-full" disabled={isLoading}>
                  <Link href="/cart" onClick={closeCart}>
                    View Cart
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                  disabled={isLoading}
                >
                  <Link href="/checkout" onClick={closeCart}>
                    Checkout
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}

        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <LoadingSpinner />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
