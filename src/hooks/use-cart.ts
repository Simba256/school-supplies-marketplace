"use client"

import { useEffect, useRef } from "react"
import { useCartStore } from "@/stores/cart.store"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"

export function useCart() {
  const { user } = useAuth()
  const { toast } = useToast()
  const {
    cartId,
    items,
    isOpen,
    isLoading,
    setCartId,
    setItems,
    addItem: addItemToStore,
    updateItem: updateItemInStore,
    removeItem: removeItemFromStore,
    clearCart: clearCartFromStore,
    openCart,
    closeCart,
    setLoading,
    getItemCount,
    getSummary,
    getItemById,
  } = useCartStore()

  // Track if cart has been initialized to prevent multiple syncs
  const initializedRef = useRef(false)
  const userIdRef = useRef<string | null>(null)

  // Fetch cart on mount and when user changes
  useEffect(() => {
    const currentUserId = user?.id || null

    // Only sync if user changed (login/logout) or first mount
    if (userIdRef.current !== currentUserId) {
      userIdRef.current = currentUserId
      initializedRef.current = false
    }

    if (!initializedRef.current) {
      initializedRef.current = true
      fetchCart()
    }
  }, [user])

  const fetchCart = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/cart")
      const result = await response.json()

      if (result.success && result.data.cart) {
        setCartId(result.data.cart.id)
        const serverItems = result.data.items || []

        // For authenticated users, check if we need to merge localStorage items
        if (user && items.length > 0 && serverItems.length === 0) {
          console.log(`Merging ${items.length} items from localStorage to database`)
          await mergeLocalItemsToServer()
        } else {
          // Use server items as source of truth
          setItems(serverItems)
        }
      } else if (!user) {
        // Guest user with no server cart - items stay in localStorage
        // No action needed, localStorage items are already in the store
      }
    } catch (error) {
      console.error("Error fetching cart:", error)
    } finally {
      setLoading(false)
    }
  }

  const mergeLocalItemsToServer = async () => {
    const localItems = [...items]

    for (const item of localItems) {
      try {
        await fetch("/api/cart/items", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            product_id: item.product_id,
            quantity: item.quantity,
          }),
        })
      } catch (error) {
        console.error(`Failed to merge item ${item.product_id}:`, error)
      }
    }

    // Fetch fresh data from server
    const response = await fetch("/api/cart")
    const result = await response.json()
    if (result.success && result.data.cart) {
      setCartId(result.data.cart.id)
      setItems(result.data.items || [])
    }

    toast({
      title: "Cart synced",
      description: "Your cart items have been synced",
    })
  }

  const addToCart = async (productId: string, quantity: number = 1) => {
    try {
      setLoading(true)
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: productId,
          quantity,
        }),
      })

      const result = await response.json()

      if (!result.success) {
        toast({
          title: "Error",
          description: result.error?.message || "Failed to add item to cart",
          variant: "destructive",
        })
        return false
      }

      // Refresh cart from server
      await fetchCart()

      toast({
        title: "Added to cart",
        description: "Item has been added to your cart",
      })

      return true
    } catch (error) {
      console.error("Error adding to cart:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
      return false
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      })

      const result = await response.json()

      if (!result.success) {
        toast({
          title: "Error",
          description: result.error?.message || "Failed to update item",
          variant: "destructive",
        })
        return false
      }

      // Update local store
      updateItemInStore(itemId, quantity)

      return true
    } catch (error) {
      console.error("Error updating cart item:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
      return false
    } finally {
      setLoading(false)
    }
  }

  const removeFromCart = async (itemId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (!result.success) {
        toast({
          title: "Error",
          description: result.error?.message || "Failed to remove item",
          variant: "destructive",
        })
        return false
      }

      // Remove from local store
      removeItemFromStore(itemId)

      toast({
        title: "Removed from cart",
        description: "Item has been removed from your cart",
      })

      return true
    } catch (error) {
      console.error("Error removing from cart:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
      return false
    } finally {
      setLoading(false)
    }
  }

  const clearCart = () => {
    clearCartFromStore()
  }

  return {
    cartId,
    items,
    isOpen,
    isLoading,
    itemCount: getItemCount(),
    summary: getSummary(),
    openCart,
    closeCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getItemById,
    fetchCart,
  }
}
