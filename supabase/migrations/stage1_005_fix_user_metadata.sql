-- Fix the trigger to correctly extract phone number from user metadata
-- Also handle the case where phone might be stored differently

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, phone, role, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    -- Try to get phone from metadata, handle empty strings as NULL
    CASE
      WHEN NEW.raw_user_meta_data->>'phone' = '' THEN NULL
      ELSE NEW.raw_user_meta_data->>'phone'
    END,
    'customer',
    NOW(),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
