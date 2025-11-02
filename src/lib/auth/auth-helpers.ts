import { createServerClient } from "@/lib/supabase/server"

export async function getSession() {
  const supabase = await createServerClient()
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    console.error("Error getting session:", error)
    return null
  }

  return session
}

export async function getUser() {
  const supabase = await createServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error) {
    console.error("Error getting user:", error)
    return null
  }

  return user
}

export async function getUserProfile() {
  const user = await getUser()

  if (!user) {
    return null
  }

  const supabase = await createServerClient()
  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single()

  if (error) {
    console.error("Error getting user profile:", error)
    return null
  }

  return profile
}

export async function requireAuth() {
  const session = await getSession()

  if (!session) {
    throw new Error("Authentication required")
  }

  return session
}

export async function requireAdmin() {
  const profile = await getUserProfile()

  if (!profile || profile.role !== "admin") {
    throw new Error("Admin access required")
  }

  return profile
}
