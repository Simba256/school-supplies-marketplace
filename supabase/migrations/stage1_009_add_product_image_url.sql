-- Add image_url column to products table
-- This simplifies product images to a single URL field instead of JSONB array

ALTER TABLE products
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add comment for documentation
COMMENT ON COLUMN products.image_url IS 'Single product image URL (simplified from images array)';
