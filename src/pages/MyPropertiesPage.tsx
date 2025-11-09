import { useState, useEffect } from 'react';
import { Edit, Trash2, CheckCircle, Clock } from 'lucide-react';
import { supabase, Property } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type MyPropertiesPageProps = {
  onViewProperty: (property: Property) => void;
};

export default function MyPropertiesPage({ onViewProperty }: MyPropertiesPageProps) {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchMyProperties();
    }
  }, [user]);

  const fetchMyProperties = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return;

    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(properties.filter((p) => p.id !== propertyId));
      alert('Property deleted successfully');
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Failed to delete property');
    }
  };

  const handleMarkAsSold = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ status: 'sold', is_sold: true })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(
        properties.map((p) =>
          p.id === propertyId ? { ...p, status: 'sold' as const, is_sold: true } : p
        )
      );
      alert('Property marked as sold');
    } catch (error) {
      console.error('Error updating property:', error);
      alert('Failed to update property');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-6">My Properties</h1>

          {properties.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-600">You haven't listed any properties yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {properties.map((property) => (
                <div
                  key={property.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {property.title}
                        </h3>
                        {property.is_verified ? (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                            <CheckCircle size={14} />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                            <Clock size={14} />
                            <span>Pending Verification</span>
                          </span>
                        )}
                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium uppercase">
                          {property.status}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4 line-clamp-2">
                        {property.description}
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Type:</span>
                          <p className="font-medium capitalize">{property.property_type}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Price:</span>
                          <p className="font-medium">₹{property.price.toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Location:</span>
                          <p className="font-medium">{property.location}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Area:</span>
                          <p className="font-medium">{property.area_sqft.toLocaleString()} sqft</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4 border-t">
                    <button
                      onClick={() => onViewProperty(property)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition"
                    >
                      View Details
                    </button>
                    {property.status === 'available' && (
                      <button
                        onClick={() => handleMarkAsSold(property.id)}
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition"
                      >
                        Mark as Sold
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(property.id)}
                      className="border border-red-300 text-red-600 py-2 px-4 rounded-md hover:bg-red-50 transition flex items-center space-x-2"
                    >
                      <Trash2 size={18} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
