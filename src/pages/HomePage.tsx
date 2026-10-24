import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { supabase, Property } from '../lib/supabase';
import PropertyCard from '../components/PropertyCard';

type HomePageProps = {
  onViewProperty: (property: Property) => void;
};

export default function HomePage({ onViewProperty }: HomePageProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<string>('');

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchTerm, selectedType, maxPrice]);

const SAMPLE_PROPERTIES: Property[] = [
  {
    id: 'demo-1',
    owner_id: 'owner-1',
    title: 'Luxury 4BHK Villa with Private Garden',
    description: 'Stunning contemporary villa with Italian marble flooring, expansive lawn, solar panels, and state-of-the-art home automation in a gated community.',
    property_type: 'house',
    price: 32500000,
    location: 'Jubilee Hills, Hyderabad',
    address: 'Road No. 36, Jubilee Hills, Hyderabad, Telangana',
    area_sqft: 4200,
    bedrooms: 4,
    bathrooms: 5,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=80'
    ],
    is_verified: true,
    is_sold: false,
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profiles: {
      id: 'owner-1',
      email: 'owner@key2stay.com',
      full_name: 'Vikram Malhotra',
      phone: '+91 98765 43210',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  },
  {
    id: 'demo-2',
    owner_id: 'owner-2',
    title: 'Modern 3BHK High-Rise Sea-View Apartment',
    description: 'Breathtaking sea-facing apartment on the 24th floor with panoramic coastal views, infinity pool access, clubhouse, and modern designer kitchen.',
    property_type: 'apartment',
    price: 18500000,
    location: 'Worli, Mumbai',
    address: 'Seaside Boulevard, Worli, Mumbai, Maharashtra',
    area_sqft: 1850,
    bedrooms: 3,
    bathrooms: 3,
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&auto=format&fit=crop&q=80'
    ],
    is_verified: true,
    is_sold: false,
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profiles: {
      id: 'owner-2',
      email: 'priya.s@key2stay.com',
      full_name: 'Priya Sharma',
      phone: '+91 98111 22334',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  },
  {
    id: 'demo-3',
    owner_id: 'owner-3',
    title: 'Premium Grade-A Commercial Office Space',
    description: 'Fully furnished corporate office floor equipped with executive cabins, conference rooms with video conferencing, cafeteria, and 24/7 security.',
    property_type: 'commercial',
    price: 45000000,
    location: 'Whitefield, Bengaluru',
    address: 'ITPL Main Road, Whitefield, Bengaluru, Karnataka',
    area_sqft: 6500,
    bedrooms: null,
    bathrooms: 4,
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&auto=format&fit=crop&q=80'
    ],
    is_verified: true,
    is_sold: false,
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profiles: {
      id: 'owner-3',
      email: 'rahul.v@key2stay.com',
      full_name: 'Rahul Verma',
      phone: '+91 99887 76655',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  },
  {
    id: 'demo-4',
    owner_id: 'owner-4',
    title: 'Scenic Hillside Residential Plot / Land',
    description: 'Clear title, gated community layout with clear demarcation, 40-feet asphalted road, electricity, water connection, and lush green surrounding hills.',
    property_type: 'land',
    price: 9500000,
    location: 'Dehradun, Uttarakhand',
    address: 'Rajpur Road, Dehradun, Uttarakhand',
    area_sqft: 5000,
    bedrooms: null,
    bathrooms: null,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&auto=format&fit=crop&q=80'
    ],
    is_verified: true,
    is_sold: false,
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profiles: {
      id: 'owner-4',
      email: 'rajesh.k@key2stay.com',
      full_name: 'Rajesh Kumar',
      phone: '+91 94120 12345',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  },
  {
    id: 'demo-5',
    owner_id: 'owner-5',
    title: 'Skyline Penthouse with Private Jacuzzi',
    description: 'Ultra-luxurious duplex penthouse with 360-degree skyline views, personal elevator, private rooftop deck with heated jacuzzi, and smart climate control.',
    property_type: 'apartment',
    price: 52000000,
    location: 'Cyber City, Gurugram',
    address: 'Golf Course Road, DLF Phase 5, Gurugram, Haryana',
    area_sqft: 5600,
    bedrooms: 5,
    bathrooms: 6,
    images: [
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&auto=format&fit=crop&q=80'
    ],
    is_verified: true,
    is_sold: false,
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profiles: {
      id: 'owner-5',
      email: 'ananya.d@key2stay.com',
      full_name: 'Ananya Deshmukh',
      phone: '+91 97654 32190',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  },
  {
    id: 'demo-6',
    owner_id: 'owner-6',
    title: 'Eco-Friendly Smart Villa near Tech Park',
    description: 'Solar powered 3BHK villa with rainwater harvesting, EV charging station, private swimming pool, and serene landscaped backyard.',
    property_type: 'house',
    price: 24000000,
    location: 'Sarjapur Road, Bengaluru',
    address: 'Sarjapur-Marathahalli Road, Bengaluru, Karnataka',
    area_sqft: 3100,
    bedrooms: 3,
    bathrooms: 4,
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&auto=format&fit=crop&q=80'
    ],
    is_verified: true,
    is_sold: false,
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profiles: {
      id: 'owner-6',
      email: 'siddharth.m@key2stay.com',
      full_name: 'Siddharth Menon',
      phone: '+91 98450 99881',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }
];

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*, profiles(*)')
        .eq('status', 'available')
        .eq('is_verified', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data && data.length > 0 ? data : SAMPLE_PROPERTIES);
    } catch (error) {
      console.warn('Could not fetch properties from database, displaying sample properties:', error);
      setProperties(SAMPLE_PROPERTIES);
    } finally {
      setLoading(false);
    }
  };

  const filterProperties = () => {
    let filtered = [...properties];

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter((p) => p.property_type === selectedType);
    }

    if (maxPrice) {
      filtered = filtered.filter((p) => p.price <= parseFloat(maxPrice));
    }

    setFilteredProperties(filtered);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading properties...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Find Your Dream Property
          </h1>
          <p className="text-xl text-blue-100">
            Browse verified properties from trusted owners
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by title, location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
                >
                  <option value="all">All Types</option>
                  <option value="house">House</option>
                  <option value="apartment">Apartment</option>
                  <option value="land">Land</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>
            </div>

            <div>
              <input
                type="number"
                placeholder="Max Price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-600">
            Showing <span className="font-semibold">{filteredProperties.length}</span> properties
          </p>
        </div>

        {filteredProperties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">No properties found</p>
            <p className="text-gray-500 mt-2">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onClick={() => onViewProperty(property)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
