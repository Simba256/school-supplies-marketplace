-- Fix the trigger and create profiles for any existing users that don't have one

-- First, let's make sure the trigger function exists and is correct
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, phone, role, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    CASE
      WHEN NEW.raw_user_meta_data->>'phone' = '' THEN NULL
      ELSE NEW.raw_user_meta_data->>'phone'
    END,
    'customer',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING; -- Don't error if profile already exists
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop and recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Now create profiles for any existing auth users that don't have a profile
INSERT INTO public.users (id, email, full_name, phone, role, created_at, updated_at)
SELECT
  au.id,
  au.email,
  COALESCE(au.raw_user_meta_data->>'full_name', '') as full_name,
  CASE
    WHEN au.raw_user_meta_data->>'phone' = '' THEN NULL
    ELSE au.raw_user_meta_data->>'phone'
  END as phone,
  'customer' as role,
  au.created_at,
  NOW() as updated_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL; -- Only insert if profile doesn't exist
