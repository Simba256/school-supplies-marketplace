"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Mail, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Container } from "@/components/layout/container"
import { useAuth } from "@/hooks/use-auth"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function VerifyEmailPage() {
  const [isResending, setIsResending] = useState(false)
  const [resent, setResent] = useState(false)
  const { user, loading } = useAuth()
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    // If user is verified, redirect to home
    if (user?.email_confirmed_at) {
      router.push("/")
    }
  }, [user, router])

  const resendEmail = async () => {
    if (!user?.email) return

    setIsResending(true)
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
      })

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
      } else {
        setResent(true)
        toast({
          title: "Success",
          description: "Verification email sent! Please check your inbox.",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend verification email",
        variant: "destructive",
      })
    } finally {
      setIsResending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="py-16">
        <Container>
          <div className="mx-auto max-w-md">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <XCircle className="h-16 w-16 text-destructive" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Please log in to verify your email.
                  </p>
                  <Button asChild className="mt-6">
                    <Link href="/auth/login">Go to Login</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </Container>
      </div>
    )
  }

  return (
    <div className="py-16">
      <Container>
        <div className="mx-auto max-w-md">
          <Card>
            <CardHeader>
              <CardTitle>Verify Your Email</CardTitle>
              <CardDescription>
                Please check your email to complete registration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Mail className="h-12 w-12 text-primary" />
                </div>
                <p className="mt-6 text-sm text-muted-foreground">
                  We've sent a verification email to:
                </p>
                <p className="mt-2 font-medium">{user.email}</p>
                <p className="mt-6 text-sm text-muted-foreground">
                  Please click the link in the email to verify your account.
                  Once verified, you'll be able to access your profile and place orders.
                </p>

                <div className="mt-8 flex flex-col gap-3">
                  <Button
                    onClick={resendEmail}
                    disabled={isResending || resent}
                    variant="outline"
                  >
                    {isResending ? (
                      <LoadingSpinner size="sm" />
                    ) : resent ? (
                      <>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Email Sent
                      </>
                    ) : (
                      "Resend Verification Email"
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => {
                      supabase.auth.signOut()
                      router.push("/auth/login")
                    }}
                  >
                    Sign Out
                  </Button>
                </div>

                <p className="mt-8 text-xs text-muted-foreground">
                  Already verified?{" "}
                  <button
                    onClick={() => router.refresh()}
                    className="text-primary hover:underline"
                  >
                    Refresh page
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  )
}
