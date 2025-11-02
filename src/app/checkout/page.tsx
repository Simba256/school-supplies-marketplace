"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/hooks/use-cart"
import { useAddresses } from "@/hooks/use-addresses"
import { useOrders } from "@/hooks/use-orders"
import { useAuth } from "@/hooks/use-auth"
import { Container } from "@/components/layout/container"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { AddressForm } from "@/components/features/addresses/address-form"
import { ArrowLeft, MapPin, Package, Plus } from "lucide-react"
import type { Address, CreateAddressRequest, UpdateAddressRequest } from "@/types/address.types"

export default function CheckoutPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { items, summary, isLoading: cartLoading } = useCart()
  const { addresses, isLoading: addressesLoading, createAddress, fetchAddresses } = useAddresses()
  const { createOrder, isLoading: orderLoading } = useOrders()

  const [selectedShippingId, setSelectedShippingId] = useState<string>("")
  const [selectedBillingId, setSelectedBillingId] = useState<string>("")
  const [useDifferentBilling, setUseDifferentBilling] = useState(false)
  const [customerNotes, setCustomerNotes] = useState("")
  const [isAddAddressDialogOpen, setIsAddAddressDialogOpen] = useState(false)
  const [addressTypeToAdd, setAddressTypeToAdd] = useState<"shipping" | "billing">("shipping")
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)

  // Guest checkout fields
  const [guestEmail, setGuestEmail] = useState("")
  const [guestPhone, setGuestPhone] = useState("")
  const [guestShippingAddress, setGuestShippingAddress] = useState({
    full_name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "US",
    phone: "",
  })
  const [guestBillingAddress, setGuestBillingAddress] = useState({
    full_name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "US",
    phone: "",
  })

  // Guest checkout is allowed - no redirect needed
  // useEffect(() => {
  //   if (!authLoading && !user) {
  //     router.push("/auth/login?redirect=/checkout")
  //   }
  // }, [user, authLoading, router])

  // Redirect if cart is empty (but not while placing an order)
  useEffect(() => {
    if (!cartLoading && items.length === 0 && !isPlacingOrder && !orderLoading) {
      // Small delay to allow navigation to complete if order was just placed
      const timer = setTimeout(() => {
        router.push("/cart")
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [items, cartLoading, router, isPlacingOrder, orderLoading])

  // Set default addresses on load
  useEffect(() => {
    if (addresses.length > 0 && !selectedShippingId) {
      const defaultAddress = addresses.find((addr) => addr.is_default)
      const shippingAddress =
        addresses.find((addr) => addr.type === "shipping" || addr.type === "both") ||
        defaultAddress ||
        addresses[0]

      if (shippingAddress) {
        setSelectedShippingId(shippingAddress.id)
        if (!useDifferentBilling) {
          setSelectedBillingId(shippingAddress.id)
        }
      }
    }
  }, [addresses, selectedShippingId, useDifferentBilling])

  const handleOpenAddAddress = (type: "shipping" | "billing") => {
    setAddressTypeToAdd(type)
    setIsAddAddressDialogOpen(true)
  }

  const handleAddAddress = async (data: CreateAddressRequest | UpdateAddressRequest) => {
    setIsAddingAddress(true)
    try {
      const newAddress = await createAddress({
        ...data,
        type: addressTypeToAdd === "shipping" ? "shipping" : "billing",
      } as CreateAddressRequest)

      if (newAddress) {
        await fetchAddresses()
        // Select the newly created address
        if (addressTypeToAdd === "shipping") {
          setSelectedShippingId(newAddress.id)
        } else {
          setSelectedBillingId(newAddress.id)
        }
        setIsAddAddressDialogOpen(false)
      }
    } finally {
      setIsAddingAddress(false)
    }
  }

  const handlePlaceOrder = async () => {
    // Validation for logged-in users
    if (user) {
      if (!selectedShippingId) {
        alert("Please select a shipping address")
        return
      }

      if (useDifferentBilling && !selectedBillingId) {
        alert("Please select a billing address")
        return
      }
    } else {
      // Guest checkout validation
      if (!guestEmail) {
        alert("Please enter your email address")
        return
      }

      if (!guestShippingAddress.full_name || !guestShippingAddress.address_line1 ||
          !guestShippingAddress.city || !guestShippingAddress.state ||
          !guestShippingAddress.postal_code) {
        alert("Please fill in all required shipping address fields")
        return
      }

      if (useDifferentBilling && (!guestBillingAddress.full_name ||
          !guestBillingAddress.address_line1 || !guestBillingAddress.city ||
          !guestBillingAddress.state || !guestBillingAddress.postal_code)) {
        alert("Please fill in all required billing address fields")
        return
      }
    }

    // All validation passed, now place the order
    setIsPlacingOrder(true)

    try {
      if (user) {
        const orderData = {
          shipping_address_id: selectedShippingId,
          billing_address_id: useDifferentBilling ? selectedBillingId : selectedShippingId,
          customer_notes: customerNotes || undefined,
          use_different_billing: useDifferentBilling,
        }

        const order = await createOrder(orderData)

        if (order) {
          router.replace(`/orders/${order.id}`)
          // Keep flag set so cart redirect doesn't happen during navigation
          return
        }
        setIsPlacingOrder(false)
      } else {
        const orderData = {
          guest_email: guestEmail,
          guest_phone: guestPhone || guestShippingAddress.phone || undefined,
          shipping_address: guestShippingAddress,
          billing_address: useDifferentBilling ? guestBillingAddress : guestShippingAddress,
          customer_notes: customerNotes || undefined,
          use_different_billing: useDifferentBilling,
        }

        const order = await createOrder(orderData)

        if (order) {
          router.replace(`/order-confirmation?order=${order.order_number}&email=${encodeURIComponent(guestEmail)}`)
          // Keep flag set so cart redirect doesn't happen during navigation
          return
        }
        setIsPlacingOrder(false)
      }
    } catch (error) {
      console.error("Error during order placement:", error)
      setIsPlacingOrder(false)
    }
  }

  const renderAddressCard = (address: Address) => (
    <div className="flex items-start justify-between p-3 border rounded-lg">
      <div className="flex items-start gap-3">
        <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div>
          <p className="font-medium">{address.full_name}</p>
          <p className="text-sm text-muted-foreground">{address.address_line1}</p>
          {address.address_line2 && (
            <p className="text-sm text-muted-foreground">{address.address_line2}</p>
          )}
          <p className="text-sm text-muted-foreground">
            {address.city}, {address.state} {address.postal_code}
          </p>
          {address.phone && (
            <p className="text-sm text-muted-foreground">{address.phone}</p>
          )}
          {address.is_default && (
            <span className="inline-block mt-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
              Default
            </span>
          )}
        </div>
      </div>
    </div>
  )

  const shippingAddresses = addresses.filter(
    (addr) => addr.type === "shipping" || addr.type === "both"
  )
  const billingAddresses = addresses.filter(
    (addr) => addr.type === "billing" || addr.type === "both"
  )

  if (authLoading || cartLoading || addressesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (items.length === 0) {
    return null // Will redirect
  }

  return (
    <div className="py-8">
      <Container>
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link href="/cart">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cart
            </Link>
          </Button>
        </div>

        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Guest Contact Information */}
            {!user && (
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="guest-email">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <input
                      id="guest-email"
                      type="email"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="your.email@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      We&apos;ll send your order confirmation here
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="guest-phone">Phone (optional)</Label>
                    <input
                      id="guest-phone"
                      type="tel"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="(555) 123-4567"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                    />
                  </div>
                  <div className="pt-2">
                    <p className="text-sm text-muted-foreground">
                      Already have an account?{" "}
                      <Link href="/auth/login?redirect=/checkout" className="text-primary hover:underline">
                        Sign in
                      </Link>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {user ? (
                  // Authenticated user - show saved addresses
                  <>
                    {shippingAddresses.length === 0 ? (
                      <div className="text-center py-6">
                        <p className="text-muted-foreground mb-4">
                          You don&apos;t have any saved shipping addresses yet
                        </p>
                        <Button onClick={() => handleOpenAddAddress("shipping")}>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Shipping Address
                        </Button>
                      </div>
                    ) : (
                      <RadioGroup value={selectedShippingId} onValueChange={setSelectedShippingId}>
                        {shippingAddresses.map((address) => (
                          <div key={address.id} className="flex items-start gap-3">
                            <RadioGroupItem value={address.id} id={`shipping-${address.id}`} />
                            <label
                              htmlFor={`shipping-${address.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              {renderAddressCard(address)}
                            </label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}

                    {shippingAddresses.length > 0 && (
                      <Button variant="outline" onClick={() => handleOpenAddAddress("shipping")}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Address
                      </Button>
                    )}
                  </>
                ) : (
                  // Guest user - show address form
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="shipping-full-name">
                        Full Name <span className="text-red-500">*</span>
                      </Label>
                      <input
                        id="shipping-full-name"
                        type="text"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={guestShippingAddress.full_name}
                        onChange={(e) =>
                          setGuestShippingAddress({ ...guestShippingAddress, full_name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="shipping-address-1">
                        Address Line 1 <span className="text-red-500">*</span>
                      </Label>
                      <input
                        id="shipping-address-1"
                        type="text"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={guestShippingAddress.address_line1}
                        onChange={(e) =>
                          setGuestShippingAddress({ ...guestShippingAddress, address_line1: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="shipping-address-2">Address Line 2 (optional)</Label>
                      <input
                        id="shipping-address-2"
                        type="text"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={guestShippingAddress.address_line2}
                        onChange={(e) =>
                          setGuestShippingAddress({ ...guestShippingAddress, address_line2: e.target.value })
                        }
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="shipping-city">
                          City <span className="text-red-500">*</span>
                        </Label>
                        <input
                          id="shipping-city"
                          type="text"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestShippingAddress.city}
                          onChange={(e) =>
                            setGuestShippingAddress({ ...guestShippingAddress, city: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="shipping-state">
                          State <span className="text-red-500">*</span>
                        </Label>
                        <input
                          id="shipping-state"
                          type="text"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestShippingAddress.state}
                          onChange={(e) =>
                            setGuestShippingAddress({ ...guestShippingAddress, state: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="shipping-postal">
                          Postal Code <span className="text-red-500">*</span>
                        </Label>
                        <input
                          id="shipping-postal"
                          type="text"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestShippingAddress.postal_code}
                          onChange={(e) =>
                            setGuestShippingAddress({ ...guestShippingAddress, postal_code: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="shipping-phone">Phone (optional)</Label>
                        <input
                          id="shipping-phone"
                          type="tel"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestShippingAddress.phone}
                          onChange={(e) =>
                            setGuestShippingAddress({ ...guestShippingAddress, phone: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Billing Address */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Billing Address</CardTitle>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="different-billing" className="text-sm font-normal">
                      Use different billing address
                    </Label>
                    <Switch
                      id="different-billing"
                      checked={useDifferentBilling}
                      onCheckedChange={setUseDifferentBilling}
                    />
                  </div>
                </div>
              </CardHeader>
              {useDifferentBilling && (
                <CardContent className="space-y-4">
                  {user ? (
                    // Authenticated user - show saved addresses
                    <>
                      {billingAddresses.length === 0 ? (
                        <div className="text-center py-6">
                          <p className="text-muted-foreground mb-4">
                            You don&apos;t have any saved billing addresses yet
                          </p>
                          <Button onClick={() => handleOpenAddAddress("billing")}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Billing Address
                          </Button>
                        </div>
                      ) : (
                        <RadioGroup value={selectedBillingId} onValueChange={setSelectedBillingId}>
                          {billingAddresses.map((address) => (
                            <div key={address.id} className="flex items-start gap-3">
                              <RadioGroupItem value={address.id} id={`billing-${address.id}`} />
                              <label
                                htmlFor={`billing-${address.id}`}
                                className="flex-1 cursor-pointer"
                              >
                                {renderAddressCard(address)}
                              </label>
                            </div>
                          ))}
                        </RadioGroup>
                      )}
                    </>
                  ) : (
                    // Guest user - show address form
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="billing-full-name">
                          Full Name <span className="text-red-500">*</span>
                        </Label>
                        <input
                          id="billing-full-name"
                          type="text"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestBillingAddress.full_name}
                          onChange={(e) =>
                            setGuestBillingAddress({ ...guestBillingAddress, full_name: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billing-address-1">
                          Address Line 1 <span className="text-red-500">*</span>
                        </Label>
                        <input
                          id="billing-address-1"
                          type="text"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestBillingAddress.address_line1}
                          onChange={(e) =>
                            setGuestBillingAddress({ ...guestBillingAddress, address_line1: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billing-address-2">Address Line 2 (optional)</Label>
                        <input
                          id="billing-address-2"
                          type="text"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={guestBillingAddress.address_line2}
                          onChange={(e) =>
                            setGuestBillingAddress({ ...guestBillingAddress, address_line2: e.target.value })
                          }
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="billing-city">
                            City <span className="text-red-500">*</span>
                          </Label>
                          <input
                            id="billing-city"
                            type="text"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={guestBillingAddress.city}
                            onChange={(e) =>
                              setGuestBillingAddress({ ...guestBillingAddress, city: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="billing-state">
                            State <span className="text-red-500">*</span>
                          </Label>
                          <input
                            id="billing-state"
                            type="text"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={guestBillingAddress.state}
                            onChange={(e) =>
                              setGuestBillingAddress({ ...guestBillingAddress, state: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="billing-postal">
                            Postal Code <span className="text-red-500">*</span>
                          </Label>
                          <input
                            id="billing-postal"
                            type="text"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={guestBillingAddress.postal_code}
                            onChange={(e) =>
                              setGuestBillingAddress({ ...guestBillingAddress, postal_code: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="billing-phone">Phone (optional)</Label>
                          <input
                            id="billing-phone"
                            type="tel"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={guestBillingAddress.phone}
                            onChange={(e) =>
                              setGuestBillingAddress({ ...guestBillingAddress, phone: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Order Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Order Notes (Optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Any special instructions for your order?"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cart Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative h-16 w-16 rounded border bg-muted flex-shrink-0">
                        {item.product?.image_url ? (
                          <Image
                            src={item.product.image_url}
                            alt={item.product.name}
                            fill
                            className="object-cover rounded"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.product?.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        <p className="text-sm font-medium">
                          ${(item.price_at_addition * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${summary.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>${summary.shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (estimated)</span>
                    <span>${summary.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Total</span>
                    <span>${summary.total.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={handlePlaceOrder}
                  disabled={
                    orderLoading ||
                    (user && !selectedShippingId) ||
                    (user && useDifferentBilling && !selectedBillingId) ||
                    (!user && !guestEmail)
                  }
                >
                  {orderLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Processing...
                    </>
                  ) : (
                    `Place Order - $${summary.total.toFixed(2)}`
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  By placing your order, you agree to our terms and conditions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Add Address Dialog */}
        <Dialog open={isAddAddressDialogOpen} onOpenChange={setIsAddAddressDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Add {addressTypeToAdd === "shipping" ? "Shipping" : "Billing"} Address
              </DialogTitle>
            </DialogHeader>
            <AddressForm
              onSubmit={handleAddAddress}
              onCancel={() => setIsAddAddressDialogOpen(false)}
              submitLabel="Add Address"
              isLoading={isAddingAddress}
            />
          </DialogContent>
        </Dialog>
      </Container>
    </div>
  )
}
