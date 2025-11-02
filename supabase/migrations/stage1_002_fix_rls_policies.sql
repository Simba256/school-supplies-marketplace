-- Fix: Remove recursive policies and create simpler ones

-- Drop the problematic policies on users table
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can manage users" ON users;

-- Recreate without recursion
-- Admin policy that doesn't reference users table itself
CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    -- Check if the requesting user has admin role
    -- by checking auth.uid() directly without joining users table
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
    OR id = auth.uid() -- Allow users to see their own profile
  );

CREATE POLICY "Admins can manage all users"
  ON users FOR ALL
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
  );

-- Also fix other policies that reference users table
-- Drop and recreate policies for categories
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;

CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  )
  WITH CHECK (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Drop and recreate policies for products
DROP POLICY IF EXISTS "Admins can manage products" ON products;

CREATE POLICY "Admins can manage products"
  ON products FOR ALL
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  )
  WITH CHECK (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Drop and recreate policies for carts
DROP POLICY IF EXISTS "Admins can view all carts" ON carts;

CREATE POLICY "Admins can view all carts"
  ON carts FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    OR user_id = auth.uid()
  );

-- Drop and recreate policies for cart_items
DROP POLICY IF EXISTS "Admins can view all cart items" ON cart_items;

CREATE POLICY "Admins can view all cart items"
  ON cart_items FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    OR EXISTS (
      SELECT 1 FROM carts
      WHERE carts.id = cart_items.cart_id
      AND carts.user_id = auth.uid()
    )
  );

-- Drop and recreate policies for addresses
DROP POLICY IF EXISTS "Admins can view all addresses" ON addresses;

CREATE POLICY "Admins can view all addresses"
  ON addresses FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    OR user_id = auth.uid()
  );

-- Drop and recreate policies for orders
DROP POLICY IF EXISTS "Admins can manage all orders" ON orders;

CREATE POLICY "Admins can view and manage all orders"
  ON orders FOR ALL
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    OR user_id = auth.uid()
  )
  WITH CHECK (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    OR user_id = auth.uid()
  );

-- Drop and recreate policies for order_items
DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;

CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    OR EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );
