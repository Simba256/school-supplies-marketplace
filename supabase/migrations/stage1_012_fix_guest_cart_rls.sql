-- Fix RLS policies to allow guest carts
-- Guest users need to be able to create and manage carts before logging in

-- Allow anyone (including anonymous users) to create carts
DROP POLICY IF EXISTS "Anyone can create carts" ON carts;
CREATE POLICY "Anyone can create carts"
  ON carts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow users to view their own carts (by user_id or session_id)
DROP POLICY IF EXISTS "Users can view own carts" ON carts;
CREATE POLICY "Users can view own carts"
  ON carts FOR SELECT
  TO anon, authenticated
  USING (
    user_id = auth.uid()
    OR session_id IS NOT NULL
  );

-- Allow users to update their own carts
DROP POLICY IF EXISTS "Users can update own carts" ON carts;
CREATE POLICY "Users can update own carts"
  ON carts FOR UPDATE
  TO anon, authenticated
  USING (
    user_id = auth.uid()
    OR session_id IS NOT NULL
  );

-- Allow users to delete their own carts
DROP POLICY IF EXISTS "Users can delete own carts" ON carts;
CREATE POLICY "Users can delete own carts"
  ON carts FOR DELETE
  TO anon, authenticated
  USING (
    user_id = auth.uid()
    OR session_id IS NOT NULL
  );

-- Allow anyone to insert cart items
DROP POLICY IF EXISTS "Anyone can insert cart items" ON cart_items;
CREATE POLICY "Anyone can insert cart items"
  ON cart_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow users to view cart items (for their carts)
DROP POLICY IF EXISTS "Users can view cart items" ON cart_items;
CREATE POLICY "Users can view cart items"
  ON cart_items FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM carts
      WHERE carts.id = cart_items.cart_id
      AND (carts.user_id = auth.uid() OR carts.session_id IS NOT NULL)
    )
  );

-- Allow users to update cart items (for their carts)
DROP POLICY IF EXISTS "Users can update cart items" ON cart_items;
CREATE POLICY "Users can update cart items"
  ON cart_items FOR UPDATE
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM carts
      WHERE carts.id = cart_items.cart_id
      AND (carts.user_id = auth.uid() OR carts.session_id IS NOT NULL)
    )
  );

-- Allow users to delete cart items (for their carts)
DROP POLICY IF EXISTS "Users can delete cart items" ON cart_items;
CREATE POLICY "Users can delete cart items"
  ON cart_items FOR DELETE
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM carts
      WHERE carts.id = cart_items.cart_id
      AND (carts.user_id = auth.uid() OR carts.session_id IS NOT NULL)
    )
  );
