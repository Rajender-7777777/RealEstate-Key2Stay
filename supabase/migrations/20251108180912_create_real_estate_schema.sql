/*
  # Key2Stay Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `phone` (text)
      - `is_admin` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `properties`
      - `id` (uuid, primary key)
      - `owner_id` (uuid, references profiles)
      - `title` (text)
      - `description` (text)
      - `property_type` (text: house, apartment, land, commercial)
      - `price` (numeric)
      - `location` (text)
      - `address` (text)
      - `area_sqft` (numeric)
      - `bedrooms` (integer, nullable)
      - `bathrooms` (integer, nullable)
      - `images` (text array)
      - `is_verified` (boolean, default false)
      - `is_sold` (boolean, default false)
      - `status` (text: available, pending, sold)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `ownership_history`
      - `id` (uuid, primary key)
      - `property_id` (uuid, references properties)
      - `previous_owner_id` (uuid, references profiles, nullable)
      - `current_owner_id` (uuid, references profiles)
      - `sale_price` (numeric, nullable)
      - `transfer_date` (timestamptz)
      - `was_verified` (boolean)
      - `notes` (text)
    
    - `tour_requests`
      - `id` (uuid, primary key)
      - `property_id` (uuid, references properties)
      - `requester_id` (uuid, references profiles)
      - `owner_id` (uuid, references profiles)
      - `message` (text)
      - `preferred_date` (timestamptz, nullable)
      - `status` (text: pending, approved, rejected, completed)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to read/write their own data
    - Add policies for admins to manage verifications
    - Add policies for public read access to verified properties

  3. Functions & Triggers
    - Auto-create profile on user signup
    - Auto-verification function for previously verified properties
    - Trigger to create ownership history on property sale
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  phone text,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create properties table
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  property_type text NOT NULL CHECK (property_type IN ('house', 'apartment', 'land', 'commercial')),
  price numeric NOT NULL CHECK (price >= 0),
  location text NOT NULL,
  address text NOT NULL,
  area_sqft numeric NOT NULL CHECK (area_sqft > 0),
  bedrooms integer,
  bathrooms integer,
  images text[] DEFAULT '{}',
  is_verified boolean DEFAULT false,
  is_sold boolean DEFAULT false,
  status text DEFAULT 'available' CHECK (status IN ('available', 'pending', 'sold')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Create ownership history table
CREATE TABLE IF NOT EXISTS ownership_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  previous_owner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  current_owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  sale_price numeric,
  transfer_date timestamptz DEFAULT now(),
  was_verified boolean DEFAULT false,
  notes text
);

ALTER TABLE ownership_history ENABLE ROW LEVEL SECURITY;

-- Create tour requests table
CREATE TABLE IF NOT EXISTS tour_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  requester_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message text,
  preferred_date timestamptz,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tour_requests ENABLE ROW LEVEL SECURITY;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS properties_owner_id_idx ON properties(owner_id);
CREATE INDEX IF NOT EXISTS properties_status_idx ON properties(status);
CREATE INDEX IF NOT EXISTS properties_is_verified_idx ON properties(is_verified);
CREATE INDEX IF NOT EXISTS ownership_history_property_id_idx ON ownership_history(property_id);
CREATE INDEX IF NOT EXISTS tour_requests_property_id_idx ON tour_requests(property_id);
CREATE INDEX IF NOT EXISTS tour_requests_requester_id_idx ON tour_requests(requester_id);
CREATE INDEX IF NOT EXISTS tour_requests_owner_id_idx ON tour_requests(owner_id);

-- RLS Policies for profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for properties
DROP POLICY IF EXISTS "Anyone can view verified available properties" ON properties;
CREATE POLICY "Anyone can view verified available properties"
  ON properties FOR SELECT
  USING (is_verified = true OR owner_id = auth.uid());

DROP POLICY IF EXISTS "Users can create their own properties" ON properties;
CREATE POLICY "Users can create their own properties"
  ON properties FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update own properties" ON properties;
CREATE POLICY "Users can update own properties"
  ON properties FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Admins can update any property for verification" ON properties;
CREATE POLICY "Admins can update any property for verification"
  ON properties FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Users can delete own properties" ON properties;
CREATE POLICY "Users can delete own properties"
  ON properties FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- RLS Policies for ownership_history
DROP POLICY IF EXISTS "Anyone can view ownership history" ON ownership_history;
CREATE POLICY "Anyone can view ownership history"
  ON ownership_history FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "System can create ownership history" ON ownership_history;
CREATE POLICY "System can create ownership history"
  ON ownership_history FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for tour_requests
DROP POLICY IF EXISTS "Users can view tour requests they're involved in" ON tour_requests;
CREATE POLICY "Users can view tour requests they're involved in"
  ON tour_requests FOR SELECT
  TO authenticated
  USING (
    auth.uid() = requester_id OR
    auth.uid() = owner_id
  );

DROP POLICY IF EXISTS "Users can create tour requests" ON tour_requests;
CREATE POLICY "Users can create tour requests"
  ON tour_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

DROP POLICY IF EXISTS "Property owners can update tour request status" ON tour_requests;
CREATE POLICY "Property owners can update tour request status"
  ON tour_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', '')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auto-creating profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to check if property should be auto-verified
CREATE OR REPLACE FUNCTION public.check_auto_verify()
RETURNS trigger AS $$
DECLARE
  was_previously_verified boolean;
BEGIN
  -- Check if this owner previously had this property verified
  SELECT EXISTS (
    SELECT 1 FROM ownership_history
    WHERE property_id = NEW.id
    AND current_owner_id = NEW.owner_id
    AND was_verified = true
  ) INTO was_previously_verified;

  IF was_previously_verified THEN
    NEW.is_verified := true;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-verification
DROP TRIGGER IF EXISTS auto_verify_property ON properties;
CREATE TRIGGER auto_verify_property
  BEFORE INSERT OR UPDATE OF owner_id ON properties
  FOR EACH ROW
  EXECUTE FUNCTION public.check_auto_verify();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_properties_updated_at ON properties;
CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_tour_requests_updated_at ON tour_requests;
CREATE TRIGGER update_tour_requests_updated_at
  BEFORE UPDATE ON tour_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Create storage bucket for property images
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Anyone can view property images" ON storage.objects;
CREATE POLICY "Anyone can view property images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Authenticated users can upload property images" ON storage.objects;
CREATE POLICY "Authenticated users can upload property images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Users can update own property images" ON storage.objects;
CREATE POLICY "Users can update own property images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can delete own property images" ON storage.objects;
CREATE POLICY "Users can delete own property images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images' AND auth.uid()::text = (storage.foldername(name))[1]);