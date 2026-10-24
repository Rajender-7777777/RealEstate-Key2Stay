import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, BedDouble, Bath, Maximize, Calendar, User, CheckCircle, Clock } from 'lucide-react';
import { supabase, Property, OwnershipHistory } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type PropertyDetailPageProps = {
  property: Property;
  onBack: () => void;
};

export default function PropertyDetailPage({ property, onBack }: PropertyDetailPageProps) {
  const { user, profile } = useAuth();
  const [showTourModal, setShowTourModal] = useState(false);
  const [message, setMessage] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [history, setHistory] = useState<OwnershipHistory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOwnershipHistory();
  }, [property.id]);

  const fetchOwnershipHistory = async () => {
    const { data } = await supabase
      .from('ownership_history')
      .select('*')
      .eq('property_id', property.id)
      .order('transfer_date', { ascending: false });

    if (data) {
      setHistory(data);
    }
  };

  const handleRequestTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('tour_requests').insert({
        property_id: property.id,
        requester_id: user.id,
        owner_id: property.owner_id,
        message,
        preferred_date: preferredDate || null,
      });

      if (error) throw error;

      alert('Tour request sent successfully!');
      setShowTourModal(false);
      setMessage('');
      setPreferredDate('');
    } catch (error) {
      console.error('Error requesting tour:', error);
      alert('Failed to send tour request');
    } finally {
      setLoading(false);
    }
  };

  const images = property.images?.length
    ? property.images.map((img) =>
        img.startsWith('http')
          ? img
          : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/property-images/${img}`
      )
    : ['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200'];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft size={20} />
          <span>Back to listings</span>
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="relative h-96">
            <img
              src={images[currentImageIndex]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
            {property.is_verified && (
              <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2">
                <CheckCircle size={18} />
                <span>Verified Property</span>
              </div>
            )}
            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-3 h-3 rounded-full transition ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{property.title}</h1>
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium uppercase">
                    {property.property_type}
                  </span>
                </div>
                <div className="flex items-center text-gray-600">
                  <MapPin size={18} className="mr-1" />
                  <span>{property.location}</span>
                </div>
                <p className="text-gray-600 text-sm mt-1">{property.address}</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-blue-600">
                  ₹{property.price.toLocaleString()}
                </div>
                <div className="text-gray-500 text-sm capitalize mt-1">{property.status}</div>
              </div>
            </div>

            <div className="flex items-center space-x-6 py-4 border-y mb-6">
              {property.bedrooms !== null && (
                <div className="flex items-center space-x-2">
                  <BedDouble size={20} className="text-gray-600" />
                  <span className="font-medium">{property.bedrooms} Bedrooms</span>
                </div>
              )}
              {property.bathrooms !== null && (
                <div className="flex items-center space-x-2">
                  <Bath size={20} className="text-gray-600" />
                  <span className="font-medium">{property.bathrooms} Bathrooms</span>
                </div>
              )}
              <div className="flex items-center space-x-2">
                <Maximize size={20} className="text-gray-600" />
                <span className="font-medium">{property.area_sqft.toLocaleString()} sqft</span>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-bold mb-3">Description</h2>
              <p className="text-gray-700 leading-relaxed">{property.description}</p>
            </div>

            {user && user.id !== property.owner_id && property.status === 'available' && (
              <button
                onClick={() => setShowTourModal(true)}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition font-medium"
              >
                Request Virtual Tour
              </button>
            )}

            {history.length > 0 && (
              <div className="mt-8 pt-8 border-t">
                <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
                  <Clock size={20} />
                  <span>Ownership History</span>
                </h2>
                <div className="space-y-3">
                  {history.map((record) => (
                    <div key={record.id} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm text-gray-600">
                            Transferred on {new Date(record.transfer_date).toLocaleDateString()}
                          </p>
                          {record.sale_price && (
                            <p className="font-medium text-gray-900">
                              Sale Price: ₹{record.sale_price.toLocaleString()}
                            </p>
                          )}
                          {record.was_verified && (
                            <span className="inline-flex items-center space-x-1 text-green-600 text-sm mt-1">
                              <CheckCircle size={14} />
                              <span>Was Verified</span>
                            </span>
                          )}
                        </div>
                      </div>
                      {record.notes && <p className="text-sm text-gray-600 mt-2">{record.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showTourModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Request Virtual Tour</h2>
            <form onSubmit={handleRequestTour} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message to Owner
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Introduce yourself and mention your interest..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTourModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
