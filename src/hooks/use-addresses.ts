"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import type { Address, CreateAddressRequest, UpdateAddressRequest } from "@/types/address.types"

export function useAddresses() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Fetch addresses on mount and when user changes
  useEffect(() => {
    if (user) {
      fetchAddresses()
    } else {
      setAddresses([])
    }
  }, [user])

  const fetchAddresses = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/addresses")
      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to fetch addresses")
      }

      setAddresses(result.data)
    } catch (error: any) {
      console.error("Fetch addresses error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to fetch addresses",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const createAddress = async (data: CreateAddressRequest) => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to create address")
      }

      await fetchAddresses()
      toast({
        title: "Success",
        description: "Address created successfully",
      })

      return result.data
    } catch (error: any) {
      console.error("Create address error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to create address",
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const updateAddress = async (id: string, data: UpdateAddressRequest) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/addresses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to update address")
      }

      await fetchAddresses()
      toast({
        title: "Success",
        description: "Address updated successfully",
      })

      return result.data
    } catch (error: any) {
      console.error("Update address error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to update address",
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const deleteAddress = async (id: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/addresses/${id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to delete address")
      }

      await fetchAddresses()
      toast({
        title: "Success",
        description: "Address deleted successfully",
      })

      return true
    } catch (error: any) {
      console.error("Delete address error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to delete address",
        variant: "destructive",
      })
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const setDefaultAddress = async (id: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/addresses/${id}/set-default`, {
        method: "POST",
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to set default address")
      }

      await fetchAddresses()
      toast({
        title: "Success",
        description: "Default address updated",
      })

      return result.data
    } catch (error: any) {
      console.error("Set default address error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to set default address",
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const getDefaultAddress = () => {
    return addresses.find((address) => address.is_default) || null
  }

  const getShippingAddresses = () => {
    return addresses.filter((address) => address.type === "shipping" || address.type === "both")
  }

  const getBillingAddresses = () => {
    return addresses.filter((address) => address.type === "billing" || address.type === "both")
  }

  return {
    addresses,
    isLoading,
    fetchAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    getDefaultAddress,
    getShippingAddresses,
    getBillingAddresses,
  }
}
