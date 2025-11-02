"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Container } from "@/components/layout/container"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { CheckCircle2, ArrowRight, ShoppingBag } from "lucide-react"

function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [orderNumber, setOrderNumber] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    const orderNum = searchParams.get("order")
    const orderEmail = searchParams.get("email")

    if (!orderNum || !orderEmail) {
      router.push("/")
      return
    }

    setOrderNumber(orderNum)
    setEmail(orderEmail)
  }, [searchParams, router])

  if (!orderNumber || !email) {
    return null
  }

  return (
    <div className="py-16">
      <Container>
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center pb-6">
              <div className="flex justify-center mb-4">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle2 className="h-12 w-12 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-3xl">Order Confirmed!</CardTitle>
              <p className="text-muted-foreground mt-2">
                Thank you for your order. We&apos;ve sent a confirmation email to{" "}
                <span className="font-medium text-foreground">{email}</span>
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted rounded-lg p-4">
                <div className="text-sm text-muted-foreground mb-1">Order Number</div>
                <div className="text-2xl font-bold">{orderNumber}</div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">What&apos;s next?</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>You&apos;ll receive an order confirmation email shortly</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>We&apos;ll send you shipping updates via email</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Your order will be processed within 1-2 business days</span>
                  </li>
                </ul>
              </div>

              <div className="border-t pt-6 space-y-3">
                <p className="text-sm text-muted-foreground">
                  Want to track your order and access exclusive benefits?
                </p>
                <Button asChild className="w-full">
                  <Link href="/auth/register">
                    Create an Account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/">
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Continue Shopping
                  </Link>
                </Button>
              </div>

              <div className="text-center text-xs text-muted-foreground pt-4">
                Questions about your order? Contact us at{" "}
                <a href="mailto:support@schoolsupplies.com" className="text-primary hover:underline">
                  support@schoolsupplies.com
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  )
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <OrderConfirmationContent />
    </Suspense>
  )
}
