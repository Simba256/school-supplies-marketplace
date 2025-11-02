# Supabase Storage Setup for Product Images

## Quick Setup Guide

Follow these steps to set up image upload functionality:

### 1. Create Storage Bucket

1. Go to your Supabase Dashboard
2. Click on **Storage** in the left sidebar
3. Click **"New bucket"**
4. Configure the bucket:
   - **Name**: `products`
   - **Public bucket**: ✅ **Check this box** (images need to be publicly accessible)
   - **File size limit**: 5 MB (optional)
   - **Allowed MIME types**: `image/*` (optional)
5. Click **"Create bucket"**

### 2. Set Bucket Policies

The bucket needs to allow:
- **Public read access** (anyone can view images)
- **Authenticated users can upload** (only logged-in users can upload)
- **Authenticated users can update** (only logged-in users can replace images)
- **Authenticated users can delete** (only logged-in users can delete images)

#### Option A: Use Supabase UI (Recommended)

1. Click on your `products` bucket
2. Go to **"Policies"** tab
3. Click **"New Policy"**
4. Select **"For full customization"**

**Policy 1: Public Read Access**
```sql
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'products');
```

**Policy 2: Authenticated Upload**
```sql
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'products');
```

**Policy 3: Authenticated Update**
```sql
CREATE POLICY "Authenticated users can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'products');
```

**Policy 4: Authenticated Delete**
```sql
CREATE POLICY "Authenticated users can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'products');
```

#### Option B: Run SQL (Quick)

Go to **SQL Editor** and run this:

```sql
-- Create the bucket (if not created via UI)
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- Set policies
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'products');

CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'products');

CREATE POLICY "Authenticated users can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'products');

CREATE POLICY "Authenticated users can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'products');
```

### 3. Verify Setup

1. Go to `/admin/products/new` in your app
2. Try uploading an image
3. You should see:
   - Upload button and URL option
   - Image preview after upload
   - Remove button (X) to delete image

### 4. Test Upload

Upload a test image and verify:
- ✅ Image uploads successfully
- ✅ Image preview appears
- ✅ Image URL starts with your Supabase project URL
- ✅ Image is accessible when you paste the URL in a browser

---

## Troubleshooting

### "Upload failed" Error

**Check:**
1. Is the `products` bucket created?
2. Is the bucket set to **public**?
3. Are the storage policies created?
4. Is the user authenticated (logged in)?

**Solution:** Review the setup steps above

### "Invalid file type" Error

**Cause:** Trying to upload a non-image file

**Solution:** Only upload image files (JPG, PNG, WebP, GIF)

### "File too large" Error

**Cause:** File exceeds 5MB limit

**Solution:** Resize or compress your image before uploading

### Image doesn't display

**Check:**
1. Is the URL correct?
2. Is the bucket public?
3. Is Next.js image domain configured? (should be automatic for Supabase)

---

## Advanced Configuration

### Restrict File Types

In your bucket settings, you can restrict allowed MIME types:

```
image/jpeg
image/png
image/webp
image/gif
```

### File Size Limits

Set maximum file size in bucket settings (e.g., 5 MB)

### Admin-Only Upload

If you want only admins to upload (not all authenticated users):

```sql
-- Replace the authenticated policies with this:
CREATE POLICY "Only admins can manage product images"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id = 'products' AND
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);
```

---

## Storage Limits

**Free Plan:**
- 1 GB storage
- 2 GB bandwidth/month

**Monitor usage** in Supabase Dashboard → Settings → Usage

---

## Need Help?

Check Supabase Storage docs: https://supabase.com/docs/guides/storage
