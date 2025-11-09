import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Property } from './lib/supabase';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import AddPropertyPage from './pages/AddPropertyPage';
import MyPropertiesPage from './pages/MyPropertiesPage';
import AdminPage from './pages/AdminPage';
import TourRequestsPage from './pages/TourRequestsPage';
import ProfilePage from './pages/ProfilePage';

function AppContent() {
  const { loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const handleViewProperty = (property: Property) => {
    setSelectedProperty(property);
    setCurrentPage('property-detail');
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
    setSelectedProperty(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />

      {currentPage === 'home' && <HomePage onViewProperty={handleViewProperty} />}

      {currentPage === 'property-detail' && selectedProperty && (
        <PropertyDetailPage property={selectedProperty} onBack={handleBackToHome} />
      )}

      {currentPage === 'add-property' && (
        <AddPropertyPage onBack={handleBackToHome} onSuccess={() => setCurrentPage('my-properties')} />
      )}

      {currentPage === 'my-properties' && (
        <MyPropertiesPage onViewProperty={handleViewProperty} />
      )}

      {currentPage === 'admin' && <AdminPage onViewProperty={handleViewProperty} />}

      {currentPage === 'tour-requests' && <TourRequestsPage />}

      {currentPage === 'profile' && <ProfilePage />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
