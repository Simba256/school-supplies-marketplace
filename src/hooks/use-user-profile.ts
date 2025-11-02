"use client"

import { useQuery } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "./use-auth"

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: "customer" | "admin" | "school_admin" | "teacher"
  school_id: string | null
  created_at: string
  updated_at: string
}

export function useUserProfile() {
  const { user } = useAuth()
  const supabase = createClient()

  return useQuery<UserProfile | null>({
    queryKey: ["user-profile", user?.id],
    queryFn: async () => {
      if (!user) return null

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single()

      if (error) {
        console.error("Error fetching user profile:", {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        })
        throw new Error(`Failed to fetch profile: ${error.message}`)
      }

      return data
    },
    enabled: !!user,
  })
}
