-- Fix order number generation to avoid duplicates and revealing order volume
-- Uses a random alphanumeric string combined with timestamp for uniqueness

-- Drop the old function and sequence if they exist
DROP FUNCTION IF EXISTS generate_order_number() CASCADE;
DROP SEQUENCE IF EXISTS order_number_seq;

-- Create new function that generates non-sequential order numbers
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
DECLARE
  timestamp_part TEXT;
  random_part TEXT;
  new_order_number TEXT;
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- Excluding similar chars like O/0, I/1
  i INTEGER;
BEGIN
  -- Only generate if order_number is not already set
  IF NEW.order_number IS NOT NULL AND NEW.order_number != '' THEN
    RETURN NEW;
  END IF;

  -- Get timestamp part (base36 encoded unix timestamp for compactness)
  -- This ensures uniqueness even with same random part
  timestamp_part := UPPER(TO_HEX(EXTRACT(EPOCH FROM NOW())::BIGINT));

  -- Generate 6 random characters
  random_part := '';
  FOR i IN 1..6 LOOP
    random_part := random_part || substr(chars, (floor(random() * length(chars) + 1))::int, 1);
  END LOOP;

  -- Format: ORD-[TIMESTAMP_HEX]-[6_RANDOM_CHARS]
  -- Example: ORD-67891A2F-K3P9M7
  new_order_number := 'ORD-' || timestamp_part || '-' || random_part;

  NEW.order_number := new_order_number;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
DROP TRIGGER IF EXISTS generate_order_number_trigger ON orders;

CREATE TRIGGER generate_order_number_trigger
  BEFORE INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION generate_order_number();
