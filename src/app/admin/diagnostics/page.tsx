"use client"

import { useState } from "react"
import { Container } from "@/components/layout/container"
import { PageHeader } from "@/components/ui/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { CheckCircle2, XCircle, AlertCircle, RefreshCw } from "lucide-react"

interface DiagnosticResult {
  name: string
  status: "success" | "error" | "warning"
  message: string
  details?: string
}

export default function DiagnosticsPage() {
  const [results, setResults] = useState<DiagnosticResult[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const runDiagnostics = async () => {
    setIsRunning(true)
    const diagnostics: DiagnosticResult[] = []

    const supabase = createClient()

    // 1. Check if user is authenticated
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error || !user) {
        diagnostics.push({
          name: "Authentication",
          status: "error",
          message: "User not authenticated",
          details: "Please log in first"
        })
      } else {
        diagnostics.push({
          name: "Authentication",
          status: "success",
          message: "User authenticated",
          details: `User ID: ${user.id}`
        })
      }
    } catch (error) {
      diagnostics.push({
        name: "Authentication",
        status: "error",
        message: "Auth check failed",
        details: error instanceof Error ? error.message : "Unknown error"
      })
    }

    // 2. Check if products bucket exists
    try {
      const { data: buckets, error } = await supabase.storage.listBuckets()

      if (error) {
        diagnostics.push({
          name: "Storage - List Buckets",
          status: "error",
          message: "Failed to list buckets",
          details: error.message
        })
      } else {
        const productsBucket = buckets?.find(b => b.id === 'product-images')

        if (productsBucket) {
          diagnostics.push({
            name: "Storage - Product Images Bucket",
            status: "success",
            message: "Product-images bucket exists",
            details: `Public: ${productsBucket.public ? 'Yes' : 'No'}, Created: ${new Date(productsBucket.created_at).toLocaleDateString()}`
          })

          if (!productsBucket.public) {
            diagnostics.push({
              name: "Storage - Bucket Public",
              status: "warning",
              message: "Product-images bucket is not public",
              details: "Images might not be accessible. Set bucket to public in Supabase dashboard."
            })
          }
        } else {
          diagnostics.push({
            name: "Storage - Product Images Bucket",
            status: "error",
            message: "Product-images bucket does not exist",
            details: "Create a bucket named 'product-images' in Supabase Storage"
          })
        }

        // Show all buckets
        diagnostics.push({
          name: "Storage - All Buckets",
          status: "success",
          message: `Found ${buckets?.length || 0} bucket(s)`,
          details: buckets?.map(b => `${b.id} (${b.public ? 'public' : 'private'})`).join(', ') || 'None'
        })
      }
    } catch (error) {
      diagnostics.push({
        name: "Storage - Buckets Check",
        status: "error",
        message: "Bucket check failed",
        details: error instanceof Error ? error.message : "Unknown error"
      })
    }

    // 3. Test upload capability
    try {
      const testFile = new File(['test'], 'test.txt', { type: 'text/plain' })
      const testFileName = `test-${Date.now()}.txt`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(testFileName, testFile, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) {
        diagnostics.push({
          name: "Storage - Upload Test",
          status: "error",
          message: "Upload test failed",
          details: uploadError.message
        })
      } else {
        diagnostics.push({
          name: "Storage - Upload Test",
          status: "success",
          message: "Upload test successful",
          details: `Test file uploaded: ${uploadData.path}`
        })

        // Clean up test file
        await supabase.storage.from('product-images').remove([uploadData.path])

        diagnostics.push({
          name: "Storage - Delete Test",
          status: "success",
          message: "Delete test successful",
          details: "Test file cleaned up"
        })
      }
    } catch (error) {
      diagnostics.push({
        name: "Storage - Upload Test",
        status: "error",
        message: "Upload test failed",
        details: error instanceof Error ? error.message : "Unknown error"
      })
    }

    // 4. Check products table
    try {
      const { count, error } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })

      if (error) {
        diagnostics.push({
          name: "Database - Products Table",
          status: "error",
          message: "Failed to query products table",
          details: error.message
        })
      } else {
        diagnostics.push({
          name: "Database - Products Table",
          status: "success",
          message: "Products table accessible",
          details: `${count || 0} product(s) in database`
        })
      }
    } catch (error) {
      diagnostics.push({
        name: "Database - Products Table",
        status: "error",
        message: "Products table check failed",
        details: error instanceof Error ? error.message : "Unknown error"
      })
    }

    // 5. Check categories table
    try {
      const { count, error } = await supabase
        .from('categories')
        .select('*', { count: 'exact', head: true })

      if (error) {
        diagnostics.push({
          name: "Database - Categories Table",
          status: "error",
          message: "Failed to query categories table",
          details: error.message
        })
      } else {
        diagnostics.push({
          name: "Database - Categories Table",
          status: "success",
          message: "Categories table accessible",
          details: `${count || 0} categor${count === 1 ? 'y' : 'ies'} in database`
        })
      }
    } catch (error) {
      diagnostics.push({
        name: "Database - Categories Table",
        status: "error",
        message: "Categories table check failed",
        details: error instanceof Error ? error.message : "Unknown error"
      })
    }

    setResults(diagnostics)
    setIsRunning(false)
  }

  const getIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />
    }
  }

  const getStatusBadge = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-600">Pass</Badge>
      case 'error':
        return <Badge variant="destructive">Fail</Badge>
      case 'warning':
        return <Badge variant="secondary">Warning</Badge>
    }
  }

  return (
    <div className="py-8">
      <Container>
        <PageHeader
          title="System Diagnostics"
          description="Check your Supabase storage, database, and authentication setup"
        />

        <div className="mt-8">
          <Button onClick={runDiagnostics} disabled={isRunning}>
            {isRunning ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Run Diagnostics
              </>
            )}
          </Button>

          {results.length > 0 && (
            <div className="mt-6 space-y-4">
              {results.map((result, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getIcon(result.status)}
                        <div>
                          <CardTitle className="text-lg">{result.name}</CardTitle>
                          <CardDescription>{result.message}</CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(result.status)}
                    </div>
                  </CardHeader>
                  {result.details && (
                    <CardContent>
                      <pre className="rounded bg-muted p-3 text-xs">
                        {result.details}
                      </pre>
                    </CardContent>
                  )}
                </Card>
              ))}

              <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span className="text-sm">
                        {results.filter(r => r.status === 'success').length} Passed
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-red-600" />
                      <span className="text-sm">
                        {results.filter(r => r.status === 'error').length} Failed
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm">
                        {results.filter(r => r.status === 'warning').length} Warnings
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </Container>
    </div>
  )
}
