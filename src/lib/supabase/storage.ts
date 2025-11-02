import { createClient } from "./client"

/**
 * Upload an image to Supabase Storage
 * @param file - The file to upload
 * @param bucket - The storage bucket name (default: 'product-images')
 * @returns The public URL of the uploaded file or null if failed
 */
export async function uploadProductImage(
  file: File,
  bucket: string = "product-images"
): Promise<{ url: string | null; error: string | null }> {
  try {
    const supabase = createClient()

    // Generate a unique filename
    const fileExt = file.name.split(".").pop()
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    // Upload the file
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      })

    if (error) {
      console.error("Upload error:", error)
      return { url: null, error: error.message }
    }

    // Get the public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(data.path)

    return { url: publicUrl, error: null }
  } catch (error) {
    console.error("Unexpected upload error:", error)
    return {
      url: null,
      error: error instanceof Error ? error.message : "Upload failed",
    }
  }
}

/**
 * Delete an image from Supabase Storage
 * @param url - The full public URL of the image
 * @param bucket - The storage bucket name (default: 'product-images')
 */
export async function deleteProductImage(
  url: string,
  bucket: string = "product-images"
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = createClient()

    // Extract the file path from the URL
    const urlParts = url.split(`/${bucket}/`)
    if (urlParts.length < 2) {
      return { success: false, error: "Invalid URL format" }
    }

    const filePath = urlParts[1]

    const { error } = await supabase.storage.from(bucket).remove([filePath])

    if (error) {
      console.error("Delete error:", error)
      return { success: false, error: error.message }
    }

    return { success: true, error: null }
  } catch (error) {
    console.error("Unexpected delete error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Delete failed",
    }
  }
}
