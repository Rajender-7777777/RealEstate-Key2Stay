import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { supabase, Property } from '../lib/supabase';

type AdminPageProps = {
  onViewProperty: (property: Property) => void;
};

export default function AdminPage({ onViewProperty }: AdminPageProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingProperties();
  }, []);

  const fetchPendingProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*, profiles(*)')
        .eq('is_verified', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ is_verified: true })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(properties.filter((p) => p.id !== propertyId));
      alert('Property verified successfully!');
    } catch (error) {
      console.error('Error verifying property:', error);
      alert('Failed to verify property');
    }
  };

  const handleReject = async (propertyId: string) => {
    if (!confirm('Are you sure you want to reject this property?')) return;

    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(properties.filter((p) => p.id !== propertyId));
      alert('Property rejected and removed');
    } catch (error) {
      console.error('Error rejecting property:', error);
      alert('Failed to reject property');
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
          <h1 className="text-3xl font-bold mb-6">Property Verification</h1>

          {properties.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-600">No properties pending verification</p>
            </div>
          ) : (
            <div className="space-y-4">
              {properties.map((property) => (
                <div
                  key={property.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {property.title}
                      </h3>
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
                          <span className="text-gray-500">Owner:</span>
                          <p className="font-medium">{property.profiles?.full_name || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="mt-4">
                        {property.images?.length > 0 && (
                          <div className="flex space-x-2">
                            {property.images.slice(0, 4).map((img, idx) => (
                              <img
                                key={idx}
                                src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/property-images/${img}`}
                                alt={`Property ${idx + 1}`}
                                className="w-20 h-20 object-cover rounded"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 mt-6 pt-6 border-t">
                    <button
                      onClick={() => onViewProperty(property)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition flex items-center justify-center space-x-2"
                    >
                      <Eye size={18} />
                      <span>View Details</span>
                    </button>
                    <button
                      onClick={() => handleVerify(property.id)}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition flex items-center justify-center space-x-2"
                    >
                      <CheckCircle size={18} />
                      <span>Verify</span>
                    </button>
                    <button
                      onClick={() => handleReject(property.id)}
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition flex items-center justify-center space-x-2"
                    >
                      <XCircle size={18} />
                      <span>Reject</span>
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
