"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/use-auth"
import { Container } from "@/components/layout/container"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function TestDbPage() {
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<any>(null)
  const { user } = useAuth()
  const supabase = createClient()

  useEffect(() => {
    async function testQuery() {
      if (!user) return

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single()

      if (error) {
        setError({
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        })
      } else {
        setResult(data)
      }
    }

    testQuery()
  }, [user, supabase])

  return (
    <Container className="py-8">
      <Card>
        <CardHeader>
          <CardTitle>Database Connection Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold">Auth User:</h3>
            <pre className="mt-2 rounded bg-muted p-4 text-xs">
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>

          {error && (
            <div>
              <h3 className="font-semibold text-destructive">Error:</h3>
              <pre className="mt-2 rounded bg-destructive/10 p-4 text-xs">
                {JSON.stringify(error, null, 2)}
              </pre>
            </div>
          )}

          {result && (
            <div>
              <h3 className="font-semibold text-green-600">Success - Profile Data:</h3>
              <pre className="mt-2 rounded bg-green-50 p-4 text-xs">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </Container>
  )
}
