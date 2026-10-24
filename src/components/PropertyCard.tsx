import { MapPin, BedDouble, Bath, Maximize, CheckCircle } from 'lucide-react';
import { Property } from '../lib/supabase';

type PropertyCardProps = {
  property: Property;
  onClick: () => void;
};

export default function PropertyCard({ property, onClick }: PropertyCardProps) {
  const imageUrl = property.images?.[0]
    ? (property.images[0].startsWith('http')
        ? property.images[0]
        : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/property-images/${property.images[0]}`)
    : 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800';

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer group"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={imageUrl}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
        />
        {property.is_verified && (
          <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
            <CheckCircle size={14} />
            <span>Verified</span>
          </div>
        )}
        <div className="absolute top-3 left-3 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium uppercase">
          {property.property_type}
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">
          {property.title}
        </h3>

        <div className="flex items-center text-gray-600 mb-3 text-sm">
          <MapPin size={16} className="mr-1" />
          <span className="line-clamp-1">{property.location}</span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {property.description}
        </p>

        <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
          <div className="flex items-center space-x-3">
            {property.bedrooms !== null && (
              <div className="flex items-center space-x-1">
                <BedDouble size={16} />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms !== null && (
              <div className="flex items-center space-x-1">
                <Bath size={16} />
                <span>{property.bathrooms}</span>
              </div>
            )}
            <div className="flex items-center space-x-1">
              <Maximize size={16} />
              <span>{property.area_sqft.toLocaleString()} sqft</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div>
            <div className="text-2xl font-bold text-blue-600">
              ₹{property.price.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 capitalize">{property.status}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
