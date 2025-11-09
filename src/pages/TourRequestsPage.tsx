import { useState, useEffect } from 'react';
import { Calendar, User, CheckCircle, XCircle, Clock } from 'lucide-react';
import { supabase, TourRequest } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function TourRequestsPage() {
  const { user } = useAuth();
  const [sentRequests, setSentRequests] = useState<TourRequest[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<TourRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>('received');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchTourRequests();
    }
  }, [user]);

  const fetchTourRequests = async () => {
    if (!user) return;

    try {
      const { data: sent, error: sentError } = await supabase
        .from('tour_requests')
        .select('*, properties(*), requester:profiles!tour_requests_requester_id_fkey(*)')
        .eq('requester_id', user.id)
        .order('created_at', { ascending: false });

      const { data: received, error: receivedError } = await supabase
        .from('tour_requests')
        .select('*, properties(*), requester:profiles!tour_requests_requester_id_fkey(*)')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (sentError) throw sentError;
      if (receivedError) throw receivedError;

      setSentRequests(sent || []);
      setReceivedRequests(received || []);
    } catch (error) {
      console.error('Error fetching tour requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (requestId: string, status: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('tour_requests')
        .update({ status })
        .eq('id', requestId);

      if (error) throw error;

      setReceivedRequests(
        receivedRequests.map((req) =>
          req.id === requestId ? { ...req, status } : req
        )
      );

      alert(`Tour request ${status} successfully`);
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Failed to update request');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700',
    };

    const icons = {
      pending: Clock,
      approved: CheckCircle,
      rejected: XCircle,
      completed: CheckCircle,
    };

    const Icon = icons[status as keyof typeof icons];
    const style = styles[status as keyof typeof styles];

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${style}`}>
        <Icon size={14} />
        <span className="capitalize">{status}</span>
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  const requests = activeTab === 'sent' ? sentRequests : receivedRequests;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-6">Virtual Tour Requests</h1>

          <div className="flex space-x-4 mb-6 border-b">
            <button
              onClick={() => setActiveTab('received')}
              className={`pb-3 px-4 font-medium transition ${
                activeTab === 'received'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Received ({receivedRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`pb-3 px-4 font-medium transition ${
                activeTab === 'sent'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sent ({sentRequests.length})
            </button>
          </div>

          {requests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-600">
                No {activeTab === 'sent' ? 'sent' : 'received'} tour requests
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        {request.properties?.title}
                      </h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                        <User size={16} />
                        <span>
                          {activeTab === 'sent'
                            ? `Owner: ${request.properties?.profiles?.full_name || 'N/A'}`
                            : `Requester: ${request.requester?.full_name || 'N/A'}`}
                        </span>
                      </div>
                      {request.preferred_date && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                          <Calendar size={16} />
                          <span>
                            Preferred: {new Date(request.preferred_date).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                    {getStatusBadge(request.status)}
                  </div>

                  {request.message && (
                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                      <p className="text-sm text-gray-700">{request.message}</p>
                    </div>
                  )}

                  {activeTab === 'received' && request.status === 'pending' && (
                    <div className="flex space-x-3 pt-4 border-t">
                      <button
                        onClick={() => updateRequestStatus(request.id, 'approved')}
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition flex items-center justify-center space-x-2"
                      >
                        <CheckCircle size={18} />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => updateRequestStatus(request.id, 'rejected')}
                        className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition flex items-center justify-center space-x-2"
                      >
                        <XCircle size={18} />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  <div className="text-xs text-gray-500 mt-4">
                    Requested on {new Date(request.created_at).toLocaleDateString()}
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
