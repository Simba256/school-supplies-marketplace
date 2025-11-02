"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { useCartStore } from "@/stores/cart.store"
import type { Order, OrderWithItems, CreateOrderRequest, UpdateOrderStatusRequest } from "@/types/order.types"

export function useOrders() {
  const { user } = useAuth()
  const { toast } = useToast()
  const { clearCart: clearCartStore } = useCartStore()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Fetch orders on mount and when user changes
  useEffect(() => {
    if (user) {
      fetchOrders()
    } else {
      setOrders([])
    }
  }, [user])

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/orders")
      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to fetch orders")
      }

      setOrders(result.data)
    } catch (error: any) {
      console.error("Fetch orders error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to fetch orders",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const fetchOrder = async (id: string): Promise<OrderWithItems | null> => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/orders/${id}`)
      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to fetch order")
      }

      return result.data
    } catch (error: any) {
      console.error("Fetch order error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to fetch order",
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const createOrder = async (data: CreateOrderRequest): Promise<OrderWithItems | null> => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to create order")
      }

      // Clear the cart store since the cart was cleared in the backend
      clearCartStore()

      // Only fetch orders for authenticated users
      if (user) {
        await fetchOrders()
      }

      toast({
        title: "Order placed successfully!",
        description: `Order ${result.data.order_number} has been created`,
      })

      return result.data
    } catch (error: any) {
      console.error("Create order error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to create order",
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const updateOrderStatus = async (id: string, data: UpdateOrderStatusRequest) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to update order")
      }

      await fetchOrders()
      toast({
        title: "Success",
        description: "Order status updated successfully",
      })

      return result.data
    } catch (error: any) {
      console.error("Update order error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to update order",
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  return {
    orders,
    isLoading,
    fetchOrders,
    fetchOrder,
    createOrder,
    updateOrderStatus,
  }
}
