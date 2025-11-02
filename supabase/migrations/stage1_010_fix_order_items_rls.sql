-- Fix RLS policies for order_items to allow INSERT during checkout
-- This migration adds an INSERT policy for order_items table

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert own order items" ON order_items;
DROP POLICY IF EXISTS "System can insert order items" ON order_items;

-- Allow authenticated users to insert order items
-- This is safe because:
-- 1. Order items can only be inserted with a valid order_id
-- 2. The order must belong to the authenticated user (enforced by orders RLS)
-- 3. The checkout API validates ownership before creating order items
CREATE POLICY "Users can insert own order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Also need to allow INSERT on orders table for authenticated users
DROP POLICY IF EXISTS "Users can create own orders" ON orders;

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());
