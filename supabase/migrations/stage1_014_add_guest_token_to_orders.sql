-- Add guest_token field to orders table for guest order access
-- This allows guest users to view their orders via a secure token link in the email

-- Add guest_token column
ALTER TABLE orders ADD COLUMN guest_token VARCHAR(64) UNIQUE;

-- Create index for faster lookups
CREATE INDEX idx_orders_guest_token ON orders(guest_token) WHERE guest_token IS NOT NULL;

-- Create RLS policy to allow viewing orders by guest token
CREATE POLICY "Anyone can view orders with valid guest token"
  ON orders FOR SELECT
  TO anon, authenticated
  USING (
    guest_token IS NOT NULL
    AND guest_token != ''
  );
