import { useState } from 'react';
import { Home, LogOut, User, Plus, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

type HeaderProps = {
  currentPage: string;
  onNavigate: (page: string) => void;
};

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  const { user, profile, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  const openAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => onNavigate('home')}
                className="flex items-center space-x-2 text-xl font-bold text-gray-900 hover:text-blue-600 transition"
              >
                <Home size={24} />
                <span>RealEstate</span>
              </button>

              <nav className="hidden md:flex space-x-4">
                <button
                  onClick={() => onNavigate('home')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                    currentPage === 'home'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Properties
                </button>
                {user && (
                  <>
                    <button
                      onClick={() => onNavigate('my-properties')}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                        currentPage === 'my-properties'
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      My Properties
                    </button>
                    <button
                      onClick={() => onNavigate('tour-requests')}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                        currentPage === 'tour-requests'
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Tour Requests
                    </button>
                  </>
                )}
                {profile?.is_admin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition flex items-center space-x-1 ${
                      currentPage === 'admin'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Shield size={16} />
                    <span>Admin</span>
                  </button>
                )}
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <button
                    onClick={() => onNavigate('add-property')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition flex items-center space-x-2"
                  >
                    <Plus size={18} />
                    <span>List Property</span>
                  </button>
                  <button
                    onClick={() => onNavigate('profile')}
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition"
                  >
                    <User size={20} />
                    <span className="hidden sm:inline">{profile?.full_name || 'Profile'}</span>
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 text-gray-700 hover:text-red-600 transition"
                  >
                    <LogOut size={20} />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => openAuth('signin')}
                    className="text-gray-700 hover:text-blue-600 transition px-3 py-2 font-medium"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuth('signup')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        defaultMode={authMode}
      />
    </>
  );
}
