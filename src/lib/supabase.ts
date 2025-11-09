import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type Property = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  property_type: 'house' | 'apartment' | 'land' | 'commercial';
  price: number;
  location: string;
  address: string;
  area_sqft: number;
  bedrooms: number | null;
  bathrooms: number | null;
  images: string[];
  is_verified: boolean;
  is_sold: boolean;
  status: 'available' | 'pending' | 'sold';
  created_at: string;
  updated_at: string;
  profiles?: Profile;
};

export type OwnershipHistory = {
  id: string;
  property_id: string;
  previous_owner_id: string | null;
  current_owner_id: string;
  sale_price: number | null;
  transfer_date: string;
  was_verified: boolean;
  notes: string | null;
};

export type TourRequest = {
  id: string;
  property_id: string;
  requester_id: string;
  owner_id: string;
  message: string | null;
  preferred_date: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  created_at: string;
  updated_at: string;
  properties?: Property;
  requester?: Profile;
};
