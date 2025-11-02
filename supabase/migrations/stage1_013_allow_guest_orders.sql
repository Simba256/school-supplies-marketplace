-- Allow guest orders (orders without user_id)
-- Guest orders are identified by customer_email

-- The user_id is already nullable in the orders table, so no schema change needed
-- We just need to update RLS policies to allow guest orders

-- Drop existing orders policies
DROP POLICY IF EXISTS "Users can create own orders" ON orders;
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update orders" ON orders;

-- Allow authenticated users and anonymous users to create orders
CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Users can view their own orders (by user_id or by email for guests)
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO anon, authenticated
  USING (
    user_id = auth.uid()
    OR customer_email = auth.jwt()->>'email'
    OR user_id IS NULL  -- Allow viewing guest orders by email lookup
  );

-- Admins can view all orders
CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Admins can update all orders
CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Allow anyone to insert order items (they'll be validated by the cart relationship)
DROP POLICY IF EXISTS "Users can insert own order items" ON order_items;
CREATE POLICY "Anyone can insert order items"
  ON order_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow viewing order items for orders the user can see
DROP POLICY IF EXISTS "Users can view own order items" ON order_items;
CREATE POLICY "Users can view order items"
  ON order_items FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND (
        orders.user_id = auth.uid()
        OR orders.customer_email = auth.jwt()->>'email'
        OR orders.user_id IS NULL
      )
    )
  );

-- Admins can view all order items
DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;
CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );
